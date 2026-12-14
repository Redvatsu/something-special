import { asc, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { interactions, sessions, users } from './schema.ts';

export interface IncomingTrackEvent {
  eventId: string;
  eventName: string;
  stage: string;
  eventData?: Record<string, unknown>;
  clientTimestamp?: string;
}

function getConfiguredAdminEmails(): string[] {
  const raw = process.env['ADMIN_EMAIL'] ?? '';
  return raw
    .split(',')
    .map((entry) => entry.trim().toLowerCase())
    .filter((entry) => entry.length > 0 && entry.includes('@'));
}

export async function getOrCreateAdminUser(uid: string, email: string) {
  try {
    const normalizedEmail = email.trim().toLowerCase();
    const configuredAdmins = getConfiguredAdminEmails();

    if (configuredAdmins.length === 0) {
      return {
        user: null,
        isAdmin: false,
        missingAdminConfig: true,
      };
    }

    const shouldBeAdmin = configuredAdmins.includes(normalizedEmail);

    const inserted = await db
      .insert(users)
      .values({
        uid,
        email: normalizedEmail,
        isAdmin: shouldBeAdmin,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: normalizedEmail,
          isAdmin: shouldBeAdmin,
        },
      })
      .returning();

    return {
      user: inserted[0],
      isAdmin: inserted[0].isAdmin,
      missingAdminConfig: false,
    };
  } catch (error) {
    console.error('Database admin user lookup failed:', error);
    throw new Error('Authentication verification failed.', { cause: error });
  }
}

export async function recordSessionEvents(
  sessionId: string,
  events: IncomingTrackEvent[],
) {
  try {
    const now = new Date();
    const latestEvent = events[events.length - 1];
    const hasCompleted = events.some(
      (e) =>
        e.eventName === 'website_completed' ||
        e.eventName === 'celebration_opened',
    );
    const proposalEvent = [...events]
      .reverse()
      .find((e) => e.eventName === 'proposal_button_selected');
    const dateEvent = [...events]
      .reverse()
      .find((e) => e.eventName === 'date_preference_selected');
    const hasRevisit = events.some((e) => e.eventName === 'website_revisited');

    const existingSessions = await db
      .select()
      .from(sessions)
      .where(eq(sessions.sessionId, sessionId))
      .limit(1);

    const existing = existingSessions[0];
    const nextStage = latestEvent?.stage ?? existing?.currentStage ?? 'welcome';
    const nextStatus = hasCompleted
      ? 'completed'
      : existing?.completionStatus === 'completed'
        ? 'completed'
        : 'in_progress';
    const nextCompletedAt =
      existing?.completedAt ?? (hasCompleted ? now : null);
    const nextProposalResponse =
      (typeof proposalEvent?.eventData?.['response'] === 'string'
        ? proposalEvent.eventData['response']
        : undefined) ?? existing?.proposalResponse ?? null;
    const nextDatePreference =
      (typeof dateEvent?.eventData?.['adventureTitle'] === 'string'
        ? dateEvent.eventData['adventureTitle']
        : undefined) ?? existing?.datePreference ?? null;

    const insertedEvents: Array<typeof interactions.$inferSelect> = [];

    await db.transaction(async (tx) => {
      await tx
        .insert(sessions)
        .values({
          sessionId,
          startedAt: now,
          lastActiveAt: now,
          completedAt: nextCompletedAt,
          currentStage: nextStage,
          completionStatus: nextStatus,
          datePreference: nextDatePreference,
          proposalResponse: nextProposalResponse,
          revisitCount: hasRevisit ? 1 : 0,
        })
        .onConflictDoUpdate({
          target: sessions.sessionId,
          set: {
            lastActiveAt: now,
            currentStage: nextStage,
            completionStatus: nextStatus,
            completedAt: nextCompletedAt,
            datePreference: nextDatePreference,
            proposalResponse: nextProposalResponse,
            revisitCount: hasRevisit
              ? (existing?.revisitCount ?? 0) + 1
              : existing?.revisitCount ?? 0,
          },
        });

      for (const ev of events) {
        const parsedTime = ev.clientTimestamp
          ? new Date(ev.clientTimestamp)
          : now;
        const createdAt = Number.isNaN(parsedTime.getTime()) ? now : parsedTime;

        const rows = await tx
          .insert(interactions)
          .values({
            sessionId,
            eventId: ev.eventId,
            eventName: ev.eventName,
            stage: ev.stage,
            eventData: ev.eventData ?? {},
            createdAt,
          })
          .onConflictDoNothing({ target: interactions.eventId })
          .returning();

        if (rows.length > 0) {
          insertedEvents.push(rows[0]);
        }
      }
    });

    const updatedSessions = await db
      .select()
      .from(sessions)
      .where(eq(sessions.sessionId, sessionId))
      .limit(1);

    return {
      session: updatedSessions[0],
      insertedEvents,
    };
  } catch (error) {
    console.error('Database interaction recording failed:', error);
    throw new Error('Failed to record interaction.', { cause: error });
  }
}

export async function getAdminDashboardData() {
  try {
    const allSessions = await db
      .select()
      .from(sessions)
      .orderBy(desc(sessions.lastActiveAt));

    const allInteractions = await db
      .select()
      .from(interactions)
      .orderBy(asc(interactions.createdAt), asc(interactions.id));

    return {
      sessions: allSessions,
      interactions: allInteractions,
    };
  } catch (error) {
    console.error('Database dashboard query failed:', error);
    throw new Error('Failed to load dashboard data.', { cause: error });
  }
}

export async function getSessionInteractionsForSummary(sessionId: string) {
  try {
    return await db
      .select()
      .from(interactions)
      .where(eq(interactions.sessionId, sessionId))
      .orderBy(asc(interactions.createdAt), asc(interactions.id));
  } catch (error) {
    console.error('Database session summary lookup failed:', error);
    return [];
  }
}
