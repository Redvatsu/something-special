import type { StageId } from '../data/content.ts';

const SESSION_STORAGE_KEY = 'sbu_session_id';
const QUEUE_STORAGE_KEY = 'sbu_event_queue';
const SENT_ONCE_KEY = 'sbu_sent_once_keys';
const COMPLETED_FLAG_KEY = 'sbu_completed_before';

export interface TrackEventPayload {
  eventId: string;
  eventName: string;
  stage: StageId;
  eventData?: Record<string, unknown>;
  clientTimestamp: string;
}

const memorySentOnce = new Set<string>();
let flushInProgress = false;
let flushTimer: ReturnType<typeof setTimeout> | null = null;
let listenersBound = false;

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function getOrCreateSessionId(): string {
  try {
    let existing = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!existing || existing.length < 6) {
      existing = `sbu-${generateId()}`;
      window.localStorage.setItem(SESSION_STORAGE_KEY, existing);
    }
    return existing;
  } catch {
    return `sbu-${generateId()}`;
  }
}

export function hasCompletedBefore(): boolean {
  try {
    return window.localStorage.getItem(COMPLETED_FLAG_KEY) === 'true';
  } catch {
    return false;
  }
}

export function markCompletedLocally(): void {
  try {
    window.localStorage.setItem(COMPLETED_FLAG_KEY, 'true');
  } catch {
    // ignore storage quota errors
  }
}

function readSentOnceSet(): Set<string> {
  try {
    const raw = window.sessionStorage.getItem(SENT_ONCE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((v): v is string => typeof v === 'string'));
    }
  } catch {
    // ignore
  }
  return new Set();
}

function markOnceKey(onceKey: string): boolean {
  if (memorySentOnce.has(onceKey)) return false;
  const stored = readSentOnceSet();
  if (stored.has(onceKey)) {
    memorySentOnce.add(onceKey);
    return false;
  }
  memorySentOnce.add(onceKey);
  stored.add(onceKey);
  try {
    window.sessionStorage.setItem(SENT_ONCE_KEY, JSON.stringify([...stored]));
  } catch {
    // ignore
  }
  return true;
}

function readQueue(): TrackEventPayload[] {
  try {
    const raw = window.localStorage.getItem(QUEUE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as TrackEventPayload[]) : [];
  } catch {
    return [];
  }
}

function writeQueue(items: TrackEventPayload[]): void {
  try {
    window.localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
}

export function bindTrackerNetworkListeners(): void {
  if (listenersBound || typeof window === 'undefined') return;
  listenersBound = true;

  window.addEventListener('online', () => {
    void flushEventQueue();
  });

  window.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      const queue = readQueue();
      if (queue.length > 0 && navigator.sendBeacon) {
        const sessionId = getOrCreateSessionId();
        const blob = new Blob([JSON.stringify({ sessionId, events: queue })], {
          type: 'application/json',
        });
        const ok = navigator.sendBeacon('/api/track', blob);
        if (ok) {
          writeQueue([]);
        }
      }
    }
  });
}

export async function flushEventQueue(): Promise<boolean> {
  if (flushInProgress) return false;
  const queue = readQueue();
  if (queue.length === 0) return true;

  flushInProgress = true;
  const sessionId = getOrCreateSessionId();
  const batch = queue.slice(0, 25);

  try {
    const response = await fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, events: batch }),
    });

    if (!response.ok) {
      scheduleRetryFlush();
      return false;
    }

    const latestQueue = readQueue();
    const sentIds = new Set(batch.map((b) => b.eventId));
    const remaining = latestQueue.filter((item) => !sentIds.has(item.eventId));
    writeQueue(remaining);

    if (remaining.length > 0) {
      flushInProgress = false;
      return flushEventQueue();
    }
    return true;
  } catch {
    scheduleRetryFlush();
    return false;
  } finally {
    flushInProgress = false;
  }
}

function scheduleRetryFlush(): void {
  if (flushTimer) return;
  flushTimer = setTimeout(() => {
    flushTimer = null;
    void flushEventQueue();
  }, 4000);
}

export function trackEvent(
  eventName: string,
  stage: StageId,
  eventData: Record<string, unknown> = {},
  options?: { onceKey?: string; immediate?: boolean },
): void {
  bindTrackerNetworkListeners();

  const sessionId = getOrCreateSessionId();
  if (options?.onceKey) {
    const fullOnceKey = `${sessionId}:${options.onceKey}`;
    if (!markOnceKey(fullOnceKey)) {
      return;
    }
  }

  const eventId = options?.onceKey
    ? `${sessionId}:${options.onceKey}`
    : `${sessionId}:${eventName}:${generateId()}`;

  const payload: TrackEventPayload = {
    eventId,
    eventName,
    stage,
    eventData,
    clientTimestamp: new Date().toISOString(),
  };

  const queue = readQueue();
  if (!queue.some((q) => q.eventId === payload.eventId)) {
    queue.push(payload);
    writeQueue(queue);
  }

  if (options?.immediate !== false) {
    void flushEventQueue();
  }
}

export async function trackProposalSubmission(
  selectedLabel: string,
  buttonId: string,
): Promise<{ synced: boolean }> {
  bindTrackerNetworkListeners();
  const sessionId = getOrCreateSessionId();
  const payload: TrackEventPayload = {
    eventId: `${sessionId}:proposal_selected:${generateId()}`,
    eventName: 'proposal_button_selected',
    stage: 'proposal',
    eventData: {
      response: selectedLabel,
      buttonId,
    },
    clientTimestamp: new Date().toISOString(),
  };

  const queue = readQueue();
  queue.push(payload);
  writeQueue(queue);

  markCompletedLocally();

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const allPending = readQueue();
    const res = await fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, events: allPending.slice(0, 50) }),
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (res.ok) {
      const sentIds = new Set(allPending.slice(0, 50).map((e) => e.eventId));
      writeQueue(readQueue().filter((e) => !sentIds.has(e.eventId)));
      return { synced: true };
    }
  } catch {
    scheduleRetryFlush();
  }

  return { synced: false };
}

export function resetSessionOnceFlagsForReplay(): void {
  memorySentOnce.clear();
  try {
    window.sessionStorage.removeItem(SENT_ONCE_KEY);
  } catch {
    // ignore
  }
}
