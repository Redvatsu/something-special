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

export async function getOrCreateAdminUser(uid: string, email: string) {
  try {
    const normalizedEmail = email.trim().toLowerCase();
    const configuredAdmin = process.env['ADMIN_EMAIL']?.trim().toLowerCase();

    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.uid, uid))
      .limit(1);

    if (existingUser.length > 0) {
      const user = existingUser[0];
      if (configuredAdmin && normalizedEmail === configuredAdmin && !user.isAdmin) {
        const updated = await db
          .update(users)
          .set({ isAdmin: true, email: normalizedEmail })
          .where(eq(users.uid, uid))
          .returning();
        return updated[0];
      }
      return user;
    }

    const existingAdmins = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.isAdmin, true))
      .limit(1);

    let shouldBeAdmin = false;
    if (configuredAdmin) {
      shouldBeAdmin = normalizedEmail === configuredAdmin;
    } else if (existingAdmins.length === 0) {
      shouldBeAdmin = true;
    }

    const inserted = await db
      .insert(users)
      .values({
        uid,
        email: normalizedEmail,
        isAdmin: shouldBeAdmin,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email: normalizedEmail },
      })
      .returning();

    return inserted[0];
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
    const proposalEvent = events.find(
      (e) => e.eventName === 'proposal_button_selected',
    );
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
