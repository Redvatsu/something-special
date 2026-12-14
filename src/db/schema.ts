import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  isAdmin: boolean('is_admin').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const sessions = pgTable('sessions', {
  id: serial('id').primaryKey(),
  sessionId: text('session_id').notNull().unique(),
  startedAt: timestamp('started_at', { withTimezone: true }).defaultNow().notNull(),
  lastActiveAt: timestamp('last_active_at', { withTimezone: true }).defaultNow().notNull(),
  completedAt: timestamp('completed_at', { withTimezone: true }),
  currentStage: text('current_stage').notNull().default('welcome'),
  completionStatus: text('completion_status').notNull().default('in_progress'),
  datePreference: text('date_preference'),
  proposalResponse: text('proposal_response'),
  revisitCount: integer('revisit_count').notNull().default(0),
});

export const interactions = pgTable('interactions', {
  id: serial('id').primaryKey(),
  sessionId: text('session_id')
    .notNull()
    .references(() => sessions.sessionId, { onDelete: 'cascade' }),
  eventId: text('event_id').notNull().unique(),
  eventName: text('event_name').notNull(),
  stage: text('stage').notNull(),
  eventData: jsonb('event_data').$type<Record<string, unknown>>().default({}).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});
