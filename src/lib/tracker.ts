import type { StageId } from '../data/content.ts';

const VISIT_SESSION_KEY = 'sbu_visit_session_id';
const QUEUE_STORAGE_KEY = 'sbu_event_queue_v2';
const SENT_ONCE_KEY = 'sbu_sent_once_keys';
const VISITED_BEFORE_KEY = 'sbu_visited_before';
const COMPLETED_FLAG_KEY = 'sbu_completed_before';

export interface TrackEventPayload {
  sessionId: string;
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

/**
 * Each distinct browser visit (tab/session) gets its own session ID in sessionStorage,
 * keeping individual visits separated cleanly in PostgreSQL while preserving offline retries.
 */
export function getOrCreateVisitSessionId(): string {
  try {
    let existing = window.sessionStorage.getItem(VISIT_SESSION_KEY);
    if (!existing || existing.length < 6) {
      existing = `sbu-${generateId()}`;
      window.sessionStorage.setItem(VISIT_SESSION_KEY, existing);
    }
    return existing;
  } catch {
    return `sbu-${generateId()}`;
  }
}

export function startNewReplaySession(): string {
  memorySentOnce.clear();
  const nextId = `sbu-${generateId()}`;
  try {
    window.sessionStorage.removeItem(SENT_ONCE_KEY);
    window.sessionStorage.setItem(VISIT_SESSION_KEY, nextId);
  } catch {
    // ignore storage errors
  }
  return nextId;
}

export function hasVisitedBefore(): boolean {
  try {
    return window.localStorage.getItem(VISITED_BEFORE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function markVisitedLocally(): void {
  try {
    window.localStorage.setItem(VISITED_BEFORE_KEY, 'true');
  } catch {
    // ignore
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
    // ignore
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
        const grouped = groupEventsBySession(queue);
        let allBeaconed = true;
        for (const [sid, events] of grouped.entries()) {
          const blob = new Blob([JSON.stringify({ sessionId: sid, events })], {
            type: 'application/json',
          });
          if (!navigator.sendBeacon('/api/track', blob)) {
            allBeaconed = false;
          }
        }
        if (allBeaconed) {
          writeQueue([]);
        }
      }
    }
  });
}

function groupEventsBySession(
  events: TrackEventPayload[],
): Map<string, TrackEventPayload[]> {
  const map = new Map<string, TrackEventPayload[]>();
  for (const ev of events) {
    const sid = ev.sessionId || getOrCreateVisitSessionId();
    const list = map.get(sid) ?? [];
    list.push(ev);
    map.set(sid, list);
  }
  return map;
}

export async function flushEventQueue(): Promise<boolean> {
  if (flushInProgress) return false;
  const queue = readQueue();
  if (queue.length === 0) return true;

  flushInProgress = true;

  try {
    const grouped = groupEventsBySession(queue);
    const sentEventIds = new Set<string>();

    for (const [sid, sessionEvents] of grouped.entries()) {
      const batch = sessionEvents.slice(0, 25);
      const response = await fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: sid,
          events: batch.map(({ eventId, eventName, stage, eventData, clientTimestamp }) => ({
            eventId,
            eventName,
            stage,
            eventData,
            clientTimestamp,
          })),
        }),
      });

      if (!response.ok) {
        scheduleRetryFlush();
        return false;
      }

      batch.forEach((b) => sentEventIds.add(b.eventId));
    }

    const latestQueue = readQueue();
    const remaining = latestQueue.filter((item) => !sentEventIds.has(item.eventId));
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

  const sessionId = getOrCreateVisitSessionId();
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
    sessionId,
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

export async function trackImmediateEvent(
  eventName: string,
  stage: StageId,
  eventData: Record<string, unknown> = {},
  onceKey?: string,
): Promise<{ synced: boolean }> {
  bindTrackerNetworkListeners();
  const sessionId = getOrCreateVisitSessionId();

  if (onceKey) {
    const fullOnceKey = `${sessionId}:${onceKey}`;
    if (!markOnceKey(fullOnceKey)) {
      return { synced: true };
    }
  }

  const payload: TrackEventPayload = {
    sessionId,
    eventId: onceKey
      ? `${sessionId}:${onceKey}`
      : `${sessionId}:${eventName}:${generateId()}`,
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

  const synced = await flushEventQueue();
  return { synced };
}

export async function trackProposalSubmission(
  selectedLabel: string,
  buttonId: string,
): Promise<{ synced: boolean }> {
  markCompletedLocally();
  return trackImmediateEvent(
    'proposal_button_selected',
    'proposal',
    {
      response: selectedLabel,
      buttonId,
    },
  );
}
