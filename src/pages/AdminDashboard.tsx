import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  Check,
  Clock,
  Compass,
  Copy,
  Download,
  Heart,
  LogOut,
  Mail,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import {
  auth,
  authFetch,
  logOut,
  signInWithGoogle,
} from '../lib/firebase.ts';

interface SessionRow {
  id: number;
  sessionId: string;
  startedAt: string;
  lastActiveAt: string;
  completedAt: string | null;
  currentStage: string;
  completionStatus: string;
  datePreference: string | null;
  proposalResponse: string | null;
  revisitCount: number;
}

interface InteractionRow {
  id: number;
  sessionId: string;
  eventId: string;
  eventName: string;
  stage: string;
  eventData: Record<string, unknown>;
  createdAt: string;
}

interface DashboardResponse {
  sessions: SessionRow[];
  interactions: InteractionRow[];
  emailConfigured: boolean;
  webhookConfigured?: boolean;
}

const STAGE_LABELS: Record<string, string> = {
  welcome: 'Welcome Envelope',
  introduction: 'Personal Introduction',
  appreciation: 'Things I Adore',
  letters: 'A Few Little Letters',
  minigame: 'Our Little Game',
  adventure: 'Our First Adventure',
  buildup: 'Romantic Build-Up',
  proposal: 'Final Proposal',
  celebration: 'Celebration',
};

function formatDateTime(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function formatDuration(ms: number): string {
  if (ms <= 0 || !Number.isFinite(ms)) return '0s';
  const totalSec = Math.round(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  if (mins === 0) return `${secs}s`;
  const hrs = Math.floor(mins / 60);
  if (hrs > 0) {
    return `${hrs}h ${mins % 60}m`;
  }
  return `${mins}m ${secs}s`;
}

function formatEventName(name: string): string {
  return name
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function AdminDashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [forbiddenError, setForbiddenError] = useState<string | null>(null);

  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [copiedReport, setCopiedReport] = useState(false);
  const [testingAlert, setTestingAlert] = useState(false);
  const [testAlertMessage, setTestAlertMessage] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const fetchDashboard = useCallback(async () => {
    if (!auth.currentUser) return;
    setLoading(true);
    setLoadError(null);
    setForbiddenError(null);

    try {
      const res = await authFetch('/api/admin/dashboard');
      if (res.status === 403) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        setForbiddenError(
          body.error ?? 'This account is not authorized to view the creator dashboard.',
        );
        setData(null);
        return;
      }
      if (!res.ok) {
        throw new Error(`Request failed (${res.status})`);
      }
      const json = (await res.json()) as DashboardResponse;
      setData(json);
      setLastUpdated(new Date().toLocaleTimeString());

      setSelectedSessionId((prev) => {
        if (prev && json.sessions.some((s) => s.sessionId === prev)) {
          return prev;
        }
        return json.sessions[0]?.sessionId ?? null;
      });
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'Unable to load activity data.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authReady && user) {
      void fetchDashboard();
    }
  }, [authReady, user, fetchDashboard]);

  useEffect(() => {
    if (!authReady || !user || !autoRefresh || forbiddenError) return;
    const timer = window.setInterval(() => {
      void fetchDashboard();
    }, 6000);
    return () => window.clearInterval(timer);
  }, [authReady, user, autoRefresh, forbiddenError, fetchDashboard]);

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Google sign-in failed.',
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await logOut();
    setData(null);
    setForbiddenError(null);
  };

  const selectedSession = useMemo(() => {
    if (!data || !selectedSessionId) return null;
    return data.sessions.find((s) => s.sessionId === selectedSessionId) ?? null;
  }, [data, selectedSessionId]);

  const sessionReport = useMemo(() => {
    if (!selectedSession || !data) return null;
    const events = data.interactions.filter(
      (i) => i.sessionId === selectedSession.sessionId,
    );

    const startMs = new Date(selectedSession.startedAt).getTime();
    const endMs = new Date(
      selectedSession.completedAt ?? selectedSession.lastActiveAt,
    ).getTime();
    const totalTimeMs = Math.max(0, endMs - startMs);

    const stageDurations: Record<string, number> = {};
    const stagesVisited: string[] = [];

    for (let idx = 0; idx < events.length; idx++) {
      const current = events[idx];
      if (!stagesVisited.includes(current.stage)) {
        stagesVisited.push(current.stage);
      }
      const next = events[idx + 1];
      const curTime = new Date(current.createdAt).getTime();
      const nextTime = next
        ? new Date(next.createdAt).getTime()
        : new Date(selectedSession.lastActiveAt).getTime();
      const delta = Math.max(0, nextTime - curTime);
      stageDurations[current.stage] = (stageDurations[current.stage] ?? 0) + delta;
    }

    const appreciationCards = events
      .filter((e) => e.eventName === 'appreciation_card_opened')
      .map((e) => ({
        title: String(e.eventData['cardTitle'] ?? e.eventData['cardId'] ?? 'Card'),
        at: e.createdAt,
      }));

    const lettersOpened = events
      .filter((e) => e.eventName === 'letter_opened')
      .map((e) => ({
        title: String(e.eventData['letterTitle'] ?? e.eventData['letterId'] ?? 'Letter'),
        at: e.createdAt,
      }));

    const miniGameAnswers = events
      .filter((e) => e.eventName === 'minigame_answered')
      .map((e) => ({
        questionNumber: Number(e.eventData['questionIndex'] ?? 0),
        question: String(e.eventData['question'] ?? ''),
        answer: String(e.eventData['answer'] ?? ''),
        at: e.createdAt,
      }));

    const dateEvent = [...events]
      .reverse()
      .find((e) => e.eventName === 'date_preference_selected');

    const proposalEvent = [...events]
      .reverse()
      .find((e) => e.eventName === 'proposal_button_selected');

    return {
      session: selectedSession,
      events,
      totalTimeMs,
      stagesVisited,
      stageDurations,
      appreciationCards,
      lettersOpened,
      miniGameAnswers,
      datePreference:
        selectedSession.datePreference ??
        (typeof dateEvent?.eventData['adventureTitle'] === 'string'
          ? dateEvent.eventData['adventureTitle']
          : null),
      proposalResponse:
        selectedSession.proposalResponse ??
        (typeof proposalEvent?.eventData['response'] === 'string'
          ? proposalEvent.eventData['response']
          : null),
    };
  }, [selectedSession, data]);

  const handleCopyReport = async () => {
    if (!sessionReport) return;
    const lines = [
      'SOMEWHERE BETWEEN US — SESSION REPORT',
      `Session ID: ${sessionReport.session.sessionId}`,
      `Status: ${sessionReport.session.completionStatus}`,
      `Started: ${formatDateTime(sessionReport.session.startedAt)}`,
      `Completed: ${formatDateTime(sessionReport.session.completedAt)}`,
      `Total Time Spent: ${formatDuration(sessionReport.totalTimeMs)}`,
      `Stages Visited: ${sessionReport.stagesVisited.map((s) => STAGE_LABELS[s] ?? s).join(' -> ')}`,
      `Appreciation Cards Opened: ${sessionReport.appreciationCards.map((c) => c.title).join(', ') || 'None yet'}`,
      `Letters Opened: ${sessionReport.lettersOpened.map((l) => l.title).join(', ') || 'None yet'}`,
      'Mini-Game Answers:',
      ...sessionReport.miniGameAnswers.map(
        (a) => `  Round ${a.questionNumber}: ${a.question} => ${a.answer}`,
      ),
      `First Adventure Selection: ${sessionReport.datePreference ?? 'Not selected yet'}`,
      `Final Proposal Response: ${sessionReport.proposalResponse ?? 'Pending'}`,
      `Total Interactions: ${sessionReport.events.length}`,
    ];
    await navigator.clipboard.writeText(lines.join('\n'));
    setCopiedReport(true);
    window.setTimeout(() => setCopiedReport(false), 2000);
  };

  const handleDownloadJson = () => {
    if (!sessionReport) return;
    const blob = new Blob([JSON.stringify(sessionReport, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `somewhere-between-us-${sessionReport.session.sessionId.slice(0, 12)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#FAF8F7] flex items-center justify-center p-6">
        <p className="text-sm text-[#8A7477]">Checking session...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#FAF8F7] flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white rounded-2xl border border-[#493746]/12 p-8 shadow-sm">
          <p className="text-xs font-medium tracking-[0.16em] text-[#D98598] uppercase">
            Private Creator Console
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-[#493746]">
            Somewhere Between Us
          </h1>
          <p className="mt-3 text-sm text-[#8A7477] leading-relaxed">
            Sign in with the configured creator Google account to view Deval&apos;s
            live journey, opened letters, game answers, date pick, and proposal response.
          </p>

          {authError && (
            <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
              {authError}
            </div>
          )}

          <button
            type="button"
            onClick={() => void handleGoogleSignIn()}
            disabled={signingIn}
            className="mt-6 w-full min-h-[46px] px-5 py-2.5 rounded-xl bg-[#493746] text-white text-sm font-medium hover:bg-[#3a2b37] transition-colors cursor-pointer disabled:opacity-60"
          >
            {signingIn ? 'Signing in...' : 'Continue with Google'}
          </button>
        </div>
      </div>
    );
  }

  if (forbiddenError) {
    return (
      <div className="min-h-screen bg-[#FAF8F7] flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white rounded-2xl border border-[#493746]/12 p-8 text-center">
          <ShieldAlert className="w-10 h-10 text-[#D98598] mx-auto mb-3" />
          <h1 className="font-display text-2xl font-semibold text-[#493746]">
            Access Restricted
          </h1>
          <p className="mt-2 text-sm text-[#8A7477]">{forbiddenError}</p>
          <p className="mt-2 text-xs text-[#8A7477]">
            Signed in as {user.email}
          </p>
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="mt-6 min-h-[44px] px-5 py-2 rounded-xl border border-[#493746]/20 text-sm font-medium text-[#493746] hover:bg-[#FAF8F7] cursor-pointer"
          >
            Sign out and switch account
          </button>
        </div>
      </div>
    );
  }

  const totalSessions = data?.sessions.length ?? 0;
  const completedSessions =
    data?.sessions.filter((s) => s.completionStatus === 'completed').length ?? 0;
  const latestSession = data?.sessions[0] ?? null;
  const latestDatePick =
    data?.sessions.find((s) => s.datePreference)?.datePreference ?? null;
  const latestProposal =
    data?.sessions.find((s) => s.proposalResponse)?.proposalResponse ?? null;

  return (
    <div className="min-h-screen bg-[#FAF8F7] text-[#493746]">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#493746]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm min-w-0">
            <span className="font-display text-lg font-semibold text-[#493746] whitespace-nowrap">
              Somewhere Between Us
            </span>
            <span className="text-[#8A7477] hidden sm:inline" aria-hidden="true">
              /
            </span>
            <span className="text-[#8A7477] hidden sm:inline truncate">
              Creator Dashboard
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setAutoRefresh((v) => !v)}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                autoRefresh
                  ? 'bg-[#FCE8EC] border-[#D98598]/40 text-[#493746]'
                  : 'bg-white border-[#493746]/15 text-[#8A7477]'
              }`}
            >
              {autoRefresh ? 'Auto-refresh: On' : 'Auto-refresh: Off'}
            </button>

            <button
              type="button"
              onClick={() => void fetchDashboard()}
              disabled={loading}
              aria-label="Refresh activity data"
              className="min-h-[38px] px-3 py-1.5 rounded-lg border border-[#493746]/15 bg-white text-xs font-medium text-[#493746] hover:bg-[#FAF8F7] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <button
              type="button"
              onClick={() => void handleSignOut()}
              aria-label="Sign out"
              className="min-h-[38px] px-3 py-1.5 rounded-lg border border-[#493746]/15 bg-white text-xs font-medium text-[#8A7477] hover:text-[#493746] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#8A7477]">
          <div className="flex flex-wrap items-center gap-2">
            <span>Signed in as {user.email}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-[#D98598]" />
              {data?.emailConfigured || data?.webhookConfigured
                ? 'Milestone alerts active'
                : 'Milestone alerts standby (set RESEND_API_KEY + NOTIFICATION_TO_EMAIL or WEBHOOK_URL in Secrets)'}
            </span>
            {(data?.emailConfigured || data?.webhookConfigured) && (
              <button
                type="button"
                disabled={testingAlert}
                onClick={async () => {
                  setTestingAlert(true);
                  setTestAlertMessage(null);
                  try {
                    const res = await authFetch('/api/admin/test-notification', {
                      method: 'POST',
                    });
                    const body = (await res.json()) as {
                      emailSent?: boolean;
                      webhookSent?: boolean;
                      error?: string;
                    };
                    if (body.emailSent || body.webhookSent) {
                      setTestAlertMessage('Test alert sent!');
                    } else {
                      setTestAlertMessage(body.error ?? 'Could not deliver test alert.');
                    }
                  } catch {
                    setTestAlertMessage('Failed to send test alert.');
                  } finally {
                    setTestingAlert(false);
                  }
                }}
                className="ml-1 underline underline-offset-2 text-[#493746] hover:text-[#D98598] cursor-pointer disabled:opacity-50"
              >
                {testingAlert ? 'Sending...' : 'Send test alert'}
              </button>
            )}
            {testAlertMessage && (
              <span className="font-medium text-[#493746]">{testAlertMessage}</span>
            )}
          </div>
          {lastUpdated && (
            <span className="tabular-nums">Updated {lastUpdated}</span>
          )}
        </div>

        {loadError && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
            {loadError}
          </div>
        )}

        {/* KPI Summary Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-white rounded-xl border border-[#493746]/10 p-5">
            <p className="text-xs text-[#8A7477]">Total Sessions</p>
            <p className="mt-1.5 text-2xl font-semibold tabular-nums text-[#493746]">
              {totalSessions}
            </p>
          </div>

          <div className="bg-white rounded-xl border border-[#493746]/10 p-5">
            <p className="text-xs text-[#8A7477]">Completed Journeys</p>
            <p className="mt-1.5 text-2xl font-semibold tabular-nums text-[#493746]">
              {completedSessions}
            </p>
          </div>

          <div className="bg-white rounded-xl border border-[#493746]/10 p-5">
            <p className="text-xs text-[#8A7477]">Current Activity</p>
            <p className="mt-1.5 text-base font-semibold text-[#493746] truncate">
              {latestSession
                ? STAGE_LABELS[latestSession.currentStage] ?? latestSession.currentStage
                : 'Waiting for first open'}
            </p>
          </div>

          <div className="bg-white rounded-xl border border-[#493746]/10 p-5">
            <p className="text-xs text-[#8A7477]">First Adventure</p>
            <p className="mt-1.5 text-base font-semibold text-[#493746] truncate">
              {latestDatePick ?? 'Not picked yet'}
            </p>
          </div>

          <div className="col-span-2 lg:col-span-1 bg-white rounded-xl border border-[#D98598]/35 p-5">
            <p className="text-xs text-[#8A7477]">Proposal Response</p>
            <p className="mt-1.5 text-base font-semibold text-[#D98598] truncate">
              {latestProposal ?? 'Awaiting response'}
            </p>
          </div>
        </div>

        {data && data.sessions.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#493746]/10 p-12 text-center">
            <Heart className="w-10 h-10 text-[#D98598] mx-auto mb-3" />
            <h2 className="font-display text-2xl font-semibold text-[#493746]">
              Ready for Deval
            </h2>
            <p className="mt-2 max-w-md mx-auto text-sm text-[#8A7477]">
              No interactions have been recorded yet. As soon as she opens the
              welcome screen, her progress, opened cards, letters, quiz choices,
              date preference, and proposal response will appear here live.
            </p>
          </div>
        ) : (
          data && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Session History */}
              <div className="lg:col-span-4 bg-white rounded-xl border border-[#493746]/10 overflow-hidden">
                <div className="px-5 py-4 border-b border-[#493746]/10 flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-[#493746]">
                    Session History
                  </h2>
                  <span className="text-xs text-[#8A7477] tabular-nums">
                    {data.sessions.length} visits
                  </span>
                </div>

                <div className="divide-y divide-[#493746]/8 max-h-[560px] overflow-y-auto">
                  {data.sessions.map((s) => {
                    const isSelected = s.sessionId === selectedSessionId;
                    const isDone = s.completionStatus === 'completed';

                    return (
                      <button
                        key={s.sessionId}
                        type="button"
                        onClick={() => setSelectedSessionId(s.sessionId)}
                        className={`w-full text-left px-5 py-4 transition-colors cursor-pointer ${
                          isSelected ? 'bg-[#FCE8EC]/55' : 'hover:bg-[#FAF8F7]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium text-[#493746] truncate">
                            {STAGE_LABELS[s.currentStage] ?? s.currentStage}
                          </span>
                          <span
                            className={`text-xs font-medium ${
                              isDone ? 'text-emerald-700' : 'text-[#8A7477]'
                            }`}
                          >
                            {isDone ? 'Completed' : 'In progress'}
                          </span>
                        </div>

                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[#8A7477] tabular-nums">
                          <span>{formatDateTime(s.startedAt)}</span>
                          {s.revisitCount > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>Revisit</span>
                            </>
                          )}
                        </div>

                        {s.datePreference && (
                          <p className="mt-1.5 text-xs text-[#8B6F68]">
                            Date pick: {s.datePreference}
                          </p>
                        )}
                        {s.proposalResponse && (
                          <p className="mt-1 text-xs font-medium text-[#D98598]">
                            Answered: {s.proposalResponse}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Session Report + Chronological Timeline */}
              <div className="lg:col-span-8 space-y-6">
                {sessionReport && (
                  <div className="bg-white rounded-xl border border-[#493746]/10 p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#493746]/10">
                      <div>
                        <h2 className="text-base font-semibold text-[#493746]">
                          Session Report
                        </h2>
                        <p className="text-xs text-[#8A7477] font-mono mt-0.5">
                          {sessionReport.session.sessionId}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void handleCopyReport()}
                          className="min-h-[36px] px-3 py-1.5 rounded-lg border border-[#493746]/15 text-xs font-medium text-[#493746] hover:bg-[#FAF8F7] inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          {copiedReport ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>{copiedReport ? 'Copied' : 'Copy report'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleDownloadJson}
                          className="min-h-[36px] px-3 py-1.5 rounded-lg border border-[#493746]/15 text-xs font-medium text-[#493746] hover:bg-[#FAF8F7] inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Export JSON</span>
                        </button>
                      </div>
                    </div>

                    <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-xs text-[#8A7477]">Start Time</p>
                        <p className="mt-1 font-medium tabular-nums">
                          {formatDateTime(sessionReport.session.startedAt)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-[#8A7477]">Completion Time</p>
                        <p className="mt-1 font-medium tabular-nums">
                          {formatDateTime(sessionReport.session.completedAt)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-[#8A7477]">Total Time Spent</p>
                        <p className="mt-1 font-medium tabular-nums">
                          {formatDuration(sessionReport.totalTimeMs)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-[#8A7477]">Completion Status</p>
                        <p className="mt-1 font-medium">
                          {sessionReport.session.completionStatus === 'completed'
                            ? 'Completed'
                            : 'In progress'}
                        </p>
                      </div>
                    </div>

                    {/* Date & Proposal Outcome Strip */}
                    <div className="mt-5 pt-5 border-t border-[#493746]/10 grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="p-4 rounded-xl bg-[#FAF8F7] border border-[#493746]/8">
                        <p className="text-xs text-[#8A7477] inline-flex items-center gap-1.5">
                          <Compass className="w-3.5 h-3.5 text-[#A99ACB]" />
                          <span>Date Preference</span>
                        </p>
                        <p className="mt-1 text-base font-semibold text-[#493746]">
                          {sessionReport.datePreference ?? 'Not selected yet'}
                        </p>
                      </div>

                      <div className="p-4 rounded-xl bg-[#FCE8EC]/45 border border-[#D98598]/25">
                        <p className="text-xs text-[#8A7477] inline-flex items-center gap-1.5">
                          <Heart className="w-3.5 h-3.5 text-[#D98598]" />
                          <span>Proposal Response</span>
                        </p>
                        <p className="mt-1 text-base font-semibold text-[#D98598]">
                          {sessionReport.proposalResponse ?? 'Pending'}
                        </p>
                      </div>
                    </div>

                    {/* Stage Durations */}
                    <div className="mt-6 pt-5 border-t border-[#493746]/10">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8A7477] mb-3">
                        Stages Visited & Time Spent
                      </h3>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {sessionReport.stagesVisited.map((stage) => (
                          <div
                            key={stage}
                            className="p-3 rounded-lg bg-[#FAF8F7] border border-[#493746]/8"
                          >
                            <p className="text-xs text-[#8A7477] truncate">
                              {STAGE_LABELS[stage] ?? stage}
                            </p>
                            <p className="mt-1 text-sm font-semibold tabular-nums text-[#493746] inline-flex items-center gap-1">
                              <Clock className="w-3 h-3 text-[#D98598]" />
                              {formatDuration(sessionReport.stageDurations[stage] ?? 0)}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Cards, Letters & Mini-Game Answers */}
                    <div className="mt-6 pt-5 border-t border-[#493746]/10 grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8A7477] mb-2.5">
                          Cards Opened ({sessionReport.appreciationCards.length}/5)
                        </h3>
                        {sessionReport.appreciationCards.length === 0 ? (
                          <p className="text-xs text-[#8A7477]">None opened yet.</p>
                        ) : (
                          <ul className="space-y-1.5 text-sm">
                            {sessionReport.appreciationCards.map((c, idx) => (
                              <li
                                key={idx}
                                className="flex items-center justify-between gap-2 text-[#493746]"
                              >
                                <span className="truncate">{c.title}</span>
                                <span className="text-xs text-[#8A7477] tabular-nums shrink-0">
                                  {new Date(c.at).toLocaleTimeString()}
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8A7477] mb-2.5">
                          Letters Opened ({sessionReport.lettersOpened.length}/3)
                        </h3>
                        {sessionReport.lettersOpened.length === 0 ? (
                          <p className="text-xs text-[#8A7477]">None opened yet.</p>
                        ) : (
                          <ul className="space-y-1.5 text-sm">
                            {sessionReport.lettersOpened.map((l, idx) => (
                              <li
                                key={idx}
                                className="flex items-center justify-between gap-2 text-[#493746]"
                              >
                                <span className="truncate">{l.title}</span>
                                <span className="text-xs text-[#8A7477] tabular-nums shrink-0">
                                  {new Date(l.at).toLocaleTimeString()}
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8A7477] mb-2.5">
                          This-or-That Answers
                        </h3>
                        {sessionReport.miniGameAnswers.length === 0 ? (
                          <p className="text-xs text-[#8A7477]">Not answered yet.</p>
                        ) : (
                          <ul className="space-y-2 text-sm">
                            {sessionReport.miniGameAnswers.map((a, idx) => (
                              <li key={idx} className="text-[#493746]">
                                <span className="text-xs text-[#8A7477] block">
                                  {a.question}
                                </span>
                                <span className="font-medium text-[#D98598]">
                                  {a.answer}
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Timeline of Interactions */}
                <div className="bg-white rounded-xl border border-[#493746]/10 overflow-hidden">
                  <div className="px-6 py-4 border-b border-[#493746]/10 flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-[#493746]">
                      Timeline of Interactions
                    </h2>
                    <span className="text-xs text-[#8A7477] tabular-nums">
                      {sessionReport?.events.length ?? 0} events
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-[#493746]/10 text-xs text-[#8A7477] bg-[#FAF8F7]">
                          <th className="py-2.5 px-4 font-medium">Time</th>
                          <th className="py-2.5 px-4 font-medium">Stage</th>
                          <th className="py-2.5 px-4 font-medium">Event</th>
                          <th className="py-2.5 px-4 font-medium">Details</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#493746]/8">
                        {(sessionReport?.events ?? []).map((ev) => {
                          const detailText =
                            typeof ev.eventData['response'] === 'string'
                              ? `Response: ${ev.eventData['response']}`
                              : typeof ev.eventData['adventureTitle'] === 'string'
                                ? `Picked: ${ev.eventData['adventureTitle']}`
                                : typeof ev.eventData['letterTitle'] === 'string'
                                  ? `Opened: ${ev.eventData['letterTitle']}`
                                  : typeof ev.eventData['answer'] === 'string'
                                    ? `Picked: ${ev.eventData['answer']}`
                                    : typeof ev.eventData['cardTitle'] === 'string'
                                      ? `Unfolded: ${ev.eventData['cardTitle']}`
                                      : '—';

                          return (
                            <tr key={ev.eventId} className="hover:bg-[#FAF8F7]/70">
                              <td className="py-2.5 px-4 text-xs text-[#8A7477] tabular-nums whitespace-nowrap">
                                {formatDateTime(ev.createdAt)}
                              </td>
                              <td className="py-2.5 px-4 text-xs text-[#493746] whitespace-nowrap">
                                {STAGE_LABELS[ev.stage] ?? ev.stage}
                              </td>
                              <td className="py-2.5 px-4 text-xs font-medium text-[#493746] whitespace-nowrap">
                                {formatEventName(ev.eventName)}
                              </td>
                              <td className="py-2.5 px-4 text-xs text-[#8A7477]">
                                {detailText}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )
        )}
      </main>
    </div>
  );
}
