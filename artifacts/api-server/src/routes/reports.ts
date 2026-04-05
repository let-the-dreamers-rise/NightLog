import { Router } from "express";
import { db } from "@workspace/db";
import { weeklyReportsTable, dreamsTable } from "@workspace/db";
import { eq, and, desc, sql } from "drizzle-orm";
import { requireAuth, type AuthenticatedRequest } from "../lib/auth";
import { generateWeeklyReportWithAI } from "../lib/aiService";
import { ShareWeeklyReportBody } from "@workspace/api-zod";

const router = Router();

router.get("/reports/weekly", requireAuth, async (req, res): Promise<void> => {
  const authReq = req as AuthenticatedRequest;

  const reports = await db.select().from(weeklyReportsTable).where(eq(weeklyReportsTable.userId, authReq.userId)).orderBy(desc(weeklyReportsTable.weekStart));

  res.json(reports);
});

router.post("/reports/weekly/generate", requireAuth, async (req, res): Promise<void> => {
  const authReq = req as AuthenticatedRequest;

  // Get start/end of current week (Monday to Sunday)
  const now = new Date();
  const dayOfWeek = now.getDay(); // 0 = Sunday
  const monday = new Date(now);
  monday.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
  monday.setHours(0, 0, 0, 0);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);

  const weekStart = monday.toISOString().split("T")[0];
  const weekEnd = sunday.toISOString().split("T")[0];

  // Get analyzed dreams this week
  const dreams = await db.select().from(dreamsTable).where(
    and(
      eq(dreamsTable.userId, authReq.userId),
      eq(dreamsTable.analysisStatus, "complete"),
      sql`${dreamsTable.dreamedAt} >= ${weekStart}`,
      sql`${dreamsTable.dreamedAt} <= ${weekEnd}`
    )
  );

  if (dreams.length < 1) {
    res.status(400).json({ error: "Not enough analyzed dreams this week to generate a report. Record and analyze at least one dream first." });
    return;
  }

  const reportContent = await generateWeeklyReportWithAI(dreams.map(d => ({
    title: d.title,
    content: d.content,
    symbols: d.symbols,
    emotions: d.emotions,
    archetypes: d.archetypes,
  })));

  // Upsert report for this week
  const existing = await db.select().from(weeklyReportsTable).where(and(eq(weeklyReportsTable.userId, authReq.userId), eq(weeklyReportsTable.weekStart, weekStart)));

  let report;
  if (existing.length > 0) {
    const [updated] = await db.update(weeklyReportsTable).set({
      dreamCount: dreams.length,
      dominantEmotion: reportContent.dominantEmotion,
      dominantArchetype: reportContent.dominantArchetype,
      topSymbols: reportContent.topSymbols,
      summary: reportContent.summary,
      insights: reportContent.insights,
    }).where(eq(weeklyReportsTable.id, existing[0].id)).returning();
    report = updated;
  } else {
    const [created] = await db.insert(weeklyReportsTable).values({
      userId: authReq.userId,
      weekStart,
      weekEnd,
      dreamCount: dreams.length,
      dominantEmotion: reportContent.dominantEmotion,
      dominantArchetype: reportContent.dominantArchetype,
      topSymbols: reportContent.topSymbols,
      summary: reportContent.summary,
      insights: reportContent.insights,
    }).returning();
    report = created;
  }

  res.json(report);
});

router.get("/reports/weekly/:id", requireAuth, async (req, res): Promise<void> => {
  const authReq = req as AuthenticatedRequest;
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

  const [report] = await db.select().from(weeklyReportsTable).where(and(eq(weeklyReportsTable.id, id), eq(weeklyReportsTable.userId, authReq.userId)));
  if (!report) {
    res.status(404).json({ error: "Report not found" });
    return;
  }
  res.json(report);
});

// Share / unshare a weekly report (generates a public share token)
router.post("/reports/weekly/:id/share", requireAuth, async (req, res): Promise<void> => {
  const authReq = req as AuthenticatedRequest;
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

  const parseResult = ShareWeeklyReportBody.safeParse(req.body);
  if (!parseResult.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }
  const { share } = parseResult.data;

  const [report] = await db.select().from(weeklyReportsTable).where(and(eq(weeklyReportsTable.id, id), eq(weeklyReportsTable.userId, authReq.userId)));
  if (!report) {
    res.status(404).json({ error: "Report not found" });
    return;
  }

  if (share === false) {
    // Remove share token
    const [updated] = await db.update(weeklyReportsTable).set({ shareToken: null }).where(eq(weeklyReportsTable.id, id)).returning();
    res.json(updated);
    return;
  }

  const shareToken = report.shareToken ?? crypto.randomUUID();
  const [updated] = await db.update(weeklyReportsTable).set({ shareToken }).where(eq(weeklyReportsTable.id, id)).returning();
  res.json(updated);
});

// Public: get a report by share token (no auth required)
router.get("/reports/shared/:shareToken", async (req, res): Promise<void> => {
  const shareToken = Array.isArray(req.params.shareToken) ? req.params.shareToken[0] : req.params.shareToken;

  const [report] = await db.select({
    id: weeklyReportsTable.id,
    weekStart: weeklyReportsTable.weekStart,
    weekEnd: weeklyReportsTable.weekEnd,
    dreamCount: weeklyReportsTable.dreamCount,
    dominantEmotion: weeklyReportsTable.dominantEmotion,
    dominantArchetype: weeklyReportsTable.dominantArchetype,
    topSymbols: weeklyReportsTable.topSymbols,
    summary: weeklyReportsTable.summary,
    insights: weeklyReportsTable.insights,
    imageUrl: weeklyReportsTable.imageUrl,
    createdAt: weeklyReportsTable.createdAt,
  }).from(weeklyReportsTable).where(eq(weeklyReportsTable.shareToken, shareToken));

  if (!report) {
    res.status(404).json({ error: "Report not found or not shared" });
    return;
  }
  res.json(report);
});

export default router;
