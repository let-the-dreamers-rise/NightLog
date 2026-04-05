import { pgTable, text, boolean, timestamp, date, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const analysisStatusEnum = pgEnum("analysis_status", ["pending", "processing", "complete", "failed"]);

export const dreamsTable = pgTable("dreams", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id").notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  dreamedAt: date("dreamed_at").notNull(),
  mood: text("mood"),
  lucid: boolean("lucid").notNull().default(false),
  analysisStatus: analysisStatusEnum("analysis_status").notNull().default("pending"),
  symbols: text("symbols").array().notNull().default([]),
  emotions: text("emotions").array().notNull().default([]),
  archetypes: text("archetypes").array().notNull().default([]),
  interpretation: text("interpretation"),
  imageUrl: text("image_url"),
  isPublic: boolean("is_public").notNull().default(false),
  isAnonymous: boolean("is_anonymous").notNull().default(true),
  shareToken: text("share_token"),
  archivedAt: timestamp("archived_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertDreamSchema = createInsertSchema(dreamsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertDream = z.infer<typeof insertDreamSchema>;
export type Dream = typeof dreamsTable.$inferSelect;
