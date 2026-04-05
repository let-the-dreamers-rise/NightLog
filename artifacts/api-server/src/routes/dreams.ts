import { Router } from "express";
import { db } from "@workspace/db";
import { dreamsTable } from "@workspace/db";
import { eq, and, desc, sql, ilike, arrayContains, isNull } from "drizzle-orm";
import { requireAuth, type AuthenticatedRequest } from "../lib/auth";
import { analyzeDreamWithAI, generateDreamImage } from "../lib/aiService";
import { ListDreamsQueryParams, CreateDreamBody, UpdateDreamBody, ShareDreamBody } from "@workspace/api-zod";
import { checkAnalysisLimit } from "./billing";

const router = Router();

router.get("/dreams", requireAuth, async (req, res): Promise<void> => {
  const authReq = req as AuthenticatedRequest;
  const parseResult = ListDreamsQueryParams.safeParse(req.query);
  if (!parseResult.success) {
    res.status(400).json({ error: "Invalid query params" });
    return;
  }

  const { page = 1, limit = 12, search, emotion, symbol, archetype } = parseResult.data;
  const offset = (page - 1) * limit;

  let conditions = [eq(dreamsTable.userId, authReq.userId), isNull(dreamsTable.archivedAt)];

  if (search) {
    conditions.push(
      sql`(${dreamsTable.title} ILIKE ${`%${search}%`} OR ${dreamsTable.content} ILIKE ${`%${search}%`})`
    );
  }
  if (emotion) {
    conditions.push(arrayContains(dreamsTable.emotions, [emotion]));
  }
  if (symbol) {
    conditions.push(arrayContains(dreamsTable.symbols, [symbol]));
  }
  if (archetype) {
    conditions.push(arrayContains(dreamsTable.archetypes, [archetype]));
  }

  const whereClause = and(...conditions);

  const [dreams, countResult] = await Promise.all([
    db.select().from(dreamsTable).where(whereClause).orderBy(desc(dreamsTable.dreamedAt), desc(dreamsTable.createdAt)).limit(limit).offset(offset),
    db.select({ count: sql<number>`count(*)::int` }).from(dreamsTable).where(whereClause),
  ]);

  const total = countResult[0]?.count ?? 0;

  res.json({
    dreams,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  });
});

router.post("/dreams", requireAuth, async (req, res): Promise<void> => {
  const authReq = req as AuthenticatedRequest;
  const parseResult = CreateDreamBody.safeParse(req.body);
  if (!parseResult.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { title, content, dreamedAt, mood, lucid } = parseResult.data;

  const [dream] = await db.insert(dreamsTable).values({
    userId: authReq.userId,
    title,
    content,
    dreamedAt: dreamedAt instanceof Date ? dreamedAt.toISOString().split("T")[0] : String(dreamedAt),
    mood: mood ?? null,
    lucid: lucid ?? false,
    analysisStatus: "pending",
  }).returning();

  res.status(201).json(dream);
});

router.get("/dreams/stats/summary", requireAuth, async (req, res): Promise<void> => {
  const authReq = req as AuthenticatedRequest;
  const userId = authReq.userId;

  const [totalResult, analyzedResult, lucidResult, recentDreams] = await Promise.all([
    db.select({ count: sql<number>`count(*)::int` }).from(dreamsTable).where(and(eq(dreamsTable.userId, userId), isNull(dreamsTable.archivedAt))),
    db.select({ count: sql<number>`count(*)::int` }).from(dreamsTable).where(and(eq(dreamsTable.userId, userId), eq(dreamsTable.analysisStatus, "complete"), isNull(dreamsTable.archivedAt))),
    db.select({ count: sql<number>`count(*)::int` }).from(dreamsTable).where(and(eq(dreamsTable.userId, userId), eq(dreamsTable.lucid, true), isNull(dreamsTable.archivedAt))),
    db.select().from(dreamsTable).where(and(eq(dreamsTable.userId, userId), isNull(dreamsTable.archivedAt))).orderBy(desc(dreamsTable.dreamedAt)).limit(5),
  ]);

  const allAnalyzed = await db.select({ emotions: dreamsTable.emotions, symbols: dreamsTable.symbols, archetypes: dreamsTable.archetypes, dreamedAt: dreamsTable.dreamedAt }).from(dreamsTable).where(and(eq(dreamsTable.userId, userId), eq(dreamsTable.analysisStatus, "complete"), isNull(dreamsTable.archivedAt)));

  const emotionCounts: Record<string, number> = {};
  const symbolCounts: Record<string, number> = {};
  const archetypeCounts: Record<string, number> = {};

  for (const dream of allAnalyzed) {
    for (const e of dream.emotions) { emotionCounts[e] = (emotionCounts[e] || 0) + 1; }
    for (const s of dream.symbols) { symbolCounts[s] = (symbolCounts[s] || 0) + 1; }
    for (const a of dream.archetypes) { archetypeCounts[a] = (archetypeCounts[a] || 0) + 1; }
  }

  const toTagCounts = (map: Record<string, number>) =>
    Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([tag, count]) => ({ tag, count }));

  // Compute streak
  const sortedDates = allAnalyzed.map(d => d.dreamedAt).sort().reverse();
  let streakDays = 0;
  if (sortedDates.length > 0) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    let checkDate = new Date(today);
    
    for (const dateStr of sortedDates) {
      const dreamDate = new Date(dateStr);
      dreamDate.setHours(0, 0, 0, 0);
      if (dreamDate.getTime() === checkDate.getTime()) {
        streakDays++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else if (dreamDate.getTime() < checkDate.getTime()) {
        break;
      }
    }
  }

  res.json({
    totalDreams: totalResult[0]?.count ?? 0,
    analyzedDreams: analyzedResult[0]?.count ?? 0,
    lucidDreams: lucidResult[0]?.count ?? 0,
    streakDays,
    topEmotions: toTagCounts(emotionCounts),
    topSymbols: toTagCounts(symbolCounts),
    topArchetypes: toTagCounts(archetypeCounts),
    recentDreams,
  });
});

router.get("/dreams/:id", requireAuth, async (req, res): Promise<void> => {
  const authReq = req as AuthenticatedRequest;
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

  const [dream] = await db.select().from(dreamsTable).where(and(eq(dreamsTable.id, id), eq(dreamsTable.userId, authReq.userId), isNull(dreamsTable.archivedAt)));
  if (!dream) {
    res.status(404).json({ error: "Dream not found" });
    return;
  }
  res.json(dream);
});

router.patch("/dreams/:id", requireAuth, async (req, res): Promise<void> => {
  const authReq = req as AuthenticatedRequest;
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

  const parseResult = UpdateDreamBody.safeParse(req.body);
  if (!parseResult.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const updates: Record<string, unknown> = { updatedAt: new Date() };
  const { title, content, dreamedAt, mood, lucid } = parseResult.data;
  if (title !== null && title !== undefined) updates.title = title;
  if (content !== null && content !== undefined) updates.content = content;
  if (dreamedAt !== null && dreamedAt !== undefined) updates.dreamedAt = dreamedAt instanceof Date ? dreamedAt.toISOString().split("T")[0] : String(dreamedAt);
  if (mood !== undefined) updates.mood = mood;
  if (lucid !== null && lucid !== undefined) updates.lucid = lucid;

  const [updated] = await db.update(dreamsTable).set(updates).where(and(eq(dreamsTable.id, id), eq(dreamsTable.userId, authReq.userId), isNull(dreamsTable.archivedAt))).returning();
  if (!updated) {
    res.status(404).json({ error: "Dream not found" });
    return;
  }
  res.json(updated);
});

router.delete("/dreams/:id", requireAuth, async (req, res): Promise<void> => {
  const authReq = req as AuthenticatedRequest;
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

  const [archived] = await db
    .update(dreamsTable)
    .set({ archivedAt: new Date(), isPublic: false, shareToken: null })
    .where(and(eq(dreamsTable.id, id), eq(dreamsTable.userId, authReq.userId), isNull(dreamsTable.archivedAt)))
    .returning();
  if (!archived) {
    res.status(404).json({ error: "Dream not found" });
    return;
  }
  res.status(204).send();
});

router.post("/dreams/:id/analyze", requireAuth, async (req, res): Promise<void> => {
  const authReq = req as AuthenticatedRequest;
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

  const [dream] = await db.select().from(dreamsTable).where(and(eq(dreamsTable.id, id), eq(dreamsTable.userId, authReq.userId), isNull(dreamsTable.archivedAt)));
  if (!dream) {
    res.status(404).json({ error: "Dream not found" });
    return;
  }

  const canAnalyze = await checkAnalysisLimit(authReq.userId);
  if (!canAnalyze) {
    res.status(402).json({ error: "Free tier analysis limit reached. Upgrade to Premium for unlimited analysis.", code: "ANALYSIS_LIMIT_REACHED" });
    return;
  }

  // Mark as processing
  await db.update(dreamsTable).set({ analysisStatus: "processing", updatedAt: new Date() }).where(eq(dreamsTable.id, id));

  try {
    const analysis = await analyzeDreamWithAI(dream.title, dream.content);
    
    let imageUrl: string | null = dream.imageUrl;
    if (!imageUrl) {
      imageUrl = await generateDreamImage(dream.title, analysis.symbols, analysis.archetypes);
    }

    const [updated] = await db.update(dreamsTable).set({
      symbols: analysis.symbols,
      emotions: analysis.emotions,
      archetypes: analysis.archetypes,
      interpretation: analysis.interpretation,
      imageUrl,
      analysisStatus: "complete",
      updatedAt: new Date(),
    }).where(eq(dreamsTable.id, id)).returning();

    res.json(updated);
  } catch (err) {
    await db.update(dreamsTable).set({ analysisStatus: "failed", updatedAt: new Date() }).where(eq(dreamsTable.id, id));
    throw err;
  }
});

router.post("/dreams/:id/share", requireAuth, async (req, res): Promise<void> => {
  const authReq = req as AuthenticatedRequest;
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

  const parseResult = ShareDreamBody.safeParse(req.body);
  if (!parseResult.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { isPublic, isAnonymous } = parseResult.data;
  
  let shareToken: string | null = null;
  if (isPublic) {
    // Generate a share token if making public
    const [existing] = await db.select({ shareToken: dreamsTable.shareToken }).from(dreamsTable).where(eq(dreamsTable.id, id));
    shareToken = existing?.shareToken ?? crypto.randomUUID().replace(/-/g, "").slice(0, 16);
  }

  const [updated] = await db.update(dreamsTable).set({
    isPublic,
    isAnonymous,
    shareToken: isPublic ? shareToken : null,
    updatedAt: new Date(),
  }).where(and(eq(dreamsTable.id, id), eq(dreamsTable.userId, authReq.userId), isNull(dreamsTable.archivedAt))).returning();

  if (!updated) {
    res.status(404).json({ error: "Dream not found" });
    return;
  }
  res.json(updated);
});

export default router;
