import { pgTable, text, integer, timestamp, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const weeklyReportsTable = pgTable("weekly_reports", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id").notNull(),
  weekStart: date("week_start").notNull(),
  weekEnd: date("week_end").notNull(),
  dreamCount: integer("dream_count").notNull().default(0),
  dominantEmotion: text("dominant_emotion"),
  dominantArchetype: text("dominant_archetype"),
  topSymbols: text("top_symbols").array().notNull().default([]),
  summary: text("summary"),
  insights: text("insights").array().notNull().default([]),
  imageUrl: text("image_url"),
  shareToken: text("share_token").unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertWeeklyReportSchema = createInsertSchema(weeklyReportsTable).omit({
  id: true,
  createdAt: true,
});

export type InsertWeeklyReport = z.infer<typeof insertWeeklyReportSchema>;
export type WeeklyReport = typeof weeklyReportsTable.$inferSelect;
