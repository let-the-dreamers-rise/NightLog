import { Router } from "express";
import { db } from "@workspace/db";
import { dreamsTable, userPreferencesTable } from "@workspace/db";
import { eq, and, desc, sql, arrayContains, isNull, inArray } from "drizzle-orm";
import { ListRepositoryQueryParams } from "@workspace/api-zod";

const router = Router();

router.get("/repository", async (req, res): Promise<void> => {
  const parseResult = ListRepositoryQueryParams.safeParse(req.query);
  if (!parseResult.success) {
    res.status(400).json({ error: "Invalid query params" });
    return;
  }

  const { page = 1, limit = 20, search, emotion, archetype } = parseResult.data;
  const offset = (page - 1) * limit;

  let conditions = [eq(dreamsTable.isPublic, true), eq(dreamsTable.analysisStatus, "complete"), isNull(dreamsTable.archivedAt)];

  if (search) {
    conditions.push(sql`(${dreamsTable.title} ILIKE ${`%${search}%`} OR ${dreamsTable.content} ILIKE ${`%${search}%`})`);
  }
  if (emotion) {
    conditions.push(arrayContains(dreamsTable.emotions, [emotion]));
  }
  if (archetype) {
    conditions.push(arrayContains(dreamsTable.archetypes, [archetype]));
  }

  const whereClause = and(...conditions);

  const [dreams, countResult] = await Promise.all([
    db.select().from(dreamsTable).where(whereClause).orderBy(desc(dreamsTable.createdAt)).limit(limit).offset(offset),
    db.select({ count: sql<number>`count(*)::int` }).from(dreamsTable).where(whereClause),
  ]);

  // Fetch display names for non-anonymous dreams
  const userIds = [...new Set(dreams.filter(d => !d.isAnonymous).map(d => d.userId))];
  const prefMap: Record<string, string | null> = {};
  
  if (userIds.length > 0) {
    const prefs = await db.select({ userId: userPreferencesTable.userId, displayName: userPreferencesTable.displayName }).from(userPreferencesTable).where(inArray(userPreferencesTable.userId, userIds));
    for (const p of prefs) {
      prefMap[p.userId] = p.displayName;
    }
  }

  const publicDreams = dreams.map(d => ({
    id: d.id,
    title: d.title,
    content: d.content,
    dreamedAt: d.dreamedAt,
    mood: d.mood,
    lucid: d.lucid,
    symbols: d.symbols,
    emotions: d.emotions,
    archetypes: d.archetypes,
    interpretation: d.interpretation,
    imageUrl: d.imageUrl,
    authorName: d.isAnonymous ? null : (prefMap[d.userId] ?? null),
    shareToken: d.shareToken!,
    createdAt: d.createdAt,
    isPublic: d.isPublic,
  }));

  const total = countResult[0]?.count ?? 0;

  res.json({
    dreams: publicDreams,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  });
});

router.get("/repository/:shareToken", async (req, res): Promise<void> => {
  const shareToken = Array.isArray(req.params.shareToken) ? req.params.shareToken[0] : req.params.shareToken;

  const [dream] = await db.select().from(dreamsTable).where(and(eq(dreamsTable.shareToken, shareToken), eq(dreamsTable.isPublic, true), isNull(dreamsTable.archivedAt)));

  if (!dream) {
    res.status(404).json({ error: "Dream not found" });
    return;
  }

  let authorName: string | null = null;
  if (!dream.isAnonymous) {
    const [pref] = await db.select({ displayName: userPreferencesTable.displayName }).from(userPreferencesTable).where(eq(userPreferencesTable.userId, dream.userId));
    authorName = pref?.displayName ?? null;
  }

  res.json({
    id: dream.id,
    title: dream.title,
    content: dream.content,
    dreamedAt: dream.dreamedAt,
    mood: dream.mood,
    lucid: dream.lucid,
    symbols: dream.symbols,
    emotions: dream.emotions,
    archetypes: dream.archetypes,
    interpretation: dream.interpretation,
    imageUrl: dream.imageUrl,
    authorName,
    shareToken: dream.shareToken!,
    createdAt: dream.createdAt,
    isPublic: dream.isPublic,
  });
});

export default router;
