import { Router } from "express";
import { db } from "@workspace/db";
import { userPreferencesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, type AuthenticatedRequest } from "../lib/auth";
import { UpdateUserPreferencesBody } from "@workspace/api-zod";

const router = Router();

async function getOrCreatePreferences(userId: string) {
  const [existing] = await db.select().from(userPreferencesTable).where(eq(userPreferencesTable.userId, userId));
  if (existing) return existing;

  const [created] = await db.insert(userPreferencesTable).values({ userId }).returning();
  return created;
}

router.get("/users/me/preferences", requireAuth, async (req, res): Promise<void> => {
  const authReq = req as AuthenticatedRequest;
  const prefs = await getOrCreatePreferences(authReq.userId);
  res.json(prefs);
});

router.patch("/users/me/preferences", requireAuth, async (req, res): Promise<void> => {
  const authReq = req as AuthenticatedRequest;

  const parseResult = UpdateUserPreferencesBody.safeParse(req.body);
  if (!parseResult.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { displayName, autoAnalyze, defaultPublic, defaultAnonymous, emailWeeklyReport, theme } = parseResult.data;

  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (displayName !== undefined) updates.displayName = displayName;
  if (autoAnalyze !== null && autoAnalyze !== undefined) updates.autoAnalyze = autoAnalyze;
  if (defaultPublic !== null && defaultPublic !== undefined) updates.defaultPublic = defaultPublic;
  if (defaultAnonymous !== null && defaultAnonymous !== undefined) updates.defaultAnonymous = defaultAnonymous;
  if (emailWeeklyReport !== null && emailWeeklyReport !== undefined) updates.emailWeeklyReport = emailWeeklyReport;
  if (theme !== null && theme !== undefined) updates.theme = theme;

  await getOrCreatePreferences(authReq.userId);

  const [updated] = await db.update(userPreferencesTable).set(updates).where(eq(userPreferencesTable.userId, authReq.userId)).returning();

  res.json(updated);
});

export default router;
