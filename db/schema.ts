import { index, integer, jsonb, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import type { Round } from '../src/game/review';

export const rounds = pgTable('rounds', {
  id: uuid().primaryKey(),
  owner: uuid().notNull(),
  dailyDate: text('daily_date'),
  turns: integer().notNull(),
  outcome: text().notNull(),
  transcript: jsonb().$type<Round>().notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, table => [
  uniqueIndex('rounds_daily_owner').on(table.dailyDate, table.owner),
  index('rounds_owner_created').on(table.owner, table.createdAt),
]);
