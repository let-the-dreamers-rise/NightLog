import { Router } from "express";
import { db } from "@workspace/db";
import { dreamsTable, userPreferencesTable } from "@workspace/db";
import { eq, and, desc, sql, isNull } from "drizzle-orm";
import { requireAuth, type AuthenticatedRequest } from "../lib/auth";
import { generateTonightsBriefWithAI } from "../lib/aiService";

const router = Router();

const briefCache = new Map<string, { date: string; brief: string; topSymbol: string | null; topArchetype: string | null }>();

function todayKey(): string {
  return new Date().toISOString().split("T")[0];
}

router.get("/dreams/tonights-brief", requireAuth, async (req, res): Promise<void> => {
  const authReq = req as AuthenticatedRequest;
  const today = todayKey();

  const cached = briefCache.get(authReq.userId);
  if (cached && cached.date === today) {
    res.json(cached);
    return;
  }

  const recent = await db
    .select()
    .from(dreamsTable)
    .where(
      and(
        eq(dreamsTable.userId, authReq.userId),
        eq(dreamsTable.analysisStatus, "complete"),
        isNull(dreamsTable.archivedAt),
      ),
    )
    .orderBy(desc(dreamsTable.dreamedAt))
    .limit(7);

  if (recent.length === 0) {
    const empty = {
      date: today,
      brief:
        "Your dream world is still uncharted. Record a dream tonight to begin mapping the patterns of your subconscious.",
      topSymbol: null,
      topArchetype: null,
    };
    briefCache.set(authReq.userId, empty);
    res.json(empty);
    return;
  }

  const symbolCounts: Record<string, number> = {};
  const archetypeCounts: Record<string, number> = {};
  for (const d of recent) {
    for (const s of d.symbols) symbolCounts[s] = (symbolCounts[s] || 0) + 1;
    for (const a of d.archetypes) archetypeCounts[a] = (archetypeCounts[a] || 0) + 1;
  }
  const topSymbol = Object.entries(symbolCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  const topArchetype = Object.entries(archetypeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

  let brief: string;
  try {
    brief = await generateTonightsBriefWithAI(
      recent.map((d) => ({ title: d.title, symbols: d.symbols, archetypes: d.archetypes, emotions: d.emotions })),
    );
  } catch {
    brief = `Your subconscious has been circling around ${topSymbol ?? "familiar territory"}${topArchetype ? `, channeling the energy of ${topArchetype}` : ""}. Tonight your mind may revisit these themes.`;
  }

  const result = { date: today, brief, topSymbol, topArchetype };
  briefCache.set(authReq.userId, result);
  res.json(result);
});

router.get("/dreams/wake-up", requireAuth, async (req, res): Promise<void> => {
  const authReq = req as AuthenticatedRequest;

  const [latest] = await db
    .select()
    .from(dreamsTable)
    .where(and(eq(dreamsTable.userId, authReq.userId), isNull(dreamsTable.archivedAt)))
    .orderBy(desc(dreamsTable.dreamedAt), desc(dreamsTable.createdAt))
    .limit(1);

  if (!latest) {
    res.json({ dream: null });
    return;
  }

  res.json({
    dream: {
      id: latest.id,
      title: latest.title,
      imageUrl: latest.imageUrl,
      topSymbol: latest.symbols[0] ?? null,
      topArchetype: latest.archetypes[0] ?? null,
      topEmotion: latest.emotions[0] ?? null,
      dreamedAt: latest.dreamedAt,
      analysisStatus: latest.analysisStatus,
    },
  });
});

router.get("/dreams/connections", requireAuth, async (req, res): Promise<void> => {
  const authReq = req as AuthenticatedRequest;

  const dreams = await db
    .select({
      id: dreamsTable.id,
      title: dreamsTable.title,
      symbols: dreamsTable.symbols,
      archetypes: dreamsTable.archetypes,
      emotions: dreamsTable.emotions,
      mood: dreamsTable.mood,
      imageUrl: dreamsTable.imageUrl,
      dreamedAt: dreamsTable.dreamedAt,
    })
    .from(dreamsTable)
    .where(
      and(
        eq(dreamsTable.userId, authReq.userId),
        eq(dreamsTable.analysisStatus, "complete"),
        isNull(dreamsTable.archivedAt),
      ),
    )
    .orderBy(desc(dreamsTable.dreamedAt))
    .limit(60);

  const nodes = dreams.map((d) => ({
    id: d.id,
    title: d.title,
    imageUrl: d.imageUrl,
    archetype: d.archetypes[0] ?? null,
    mood: d.mood,
    dreamedAt: d.dreamedAt,
    symbolCount: d.symbols.length,
  }));

  const edges: { source: string; target: string; weight: number; shared: string[] }[] = [];
  for (let i = 0; i < dreams.length; i++) {
    for (let j = i + 1; j < dreams.length; j++) {
      const a = dreams[i];
      const b = dreams[j];
      const aTags = new Set([...a.symbols, ...a.archetypes]);
      const shared: string[] = [];
      for (const t of [...b.symbols, ...b.archetypes]) {
        if (aTags.has(t)) shared.push(t);
      }
      if (shared.length > 0) {
        edges.push({ source: a.id, target: b.id, weight: shared.length, shared });
      }
    }
  }

  res.json({ nodes, edges });
});

router.get("/dna/:userId/share", async (req, res): Promise<void> => {
  const userId = Array.isArray(req.params.userId) ? req.params.userId[0] : req.params.userId;
  const proto = (req.headers["x-forwarded-proto"] as string)?.split(",")[0]?.trim() || req.protocol || "https";
  const host = req.get("host") ?? "";
  const origin = `${proto}://${host}`;
  const ogImage = `${origin}/api/dna/${encodeURIComponent(userId)}/og.svg`;
  const spaUrl = `${origin}/dna/${encodeURIComponent(userId)}`;

  const dreams = await db
    .select({
      symbols: dreamsTable.symbols,
      archetypes: dreamsTable.archetypes,
      lucid: dreamsTable.lucid,
      analysisStatus: dreamsTable.analysisStatus,
    })
    .from(dreamsTable)
    .where(and(eq(dreamsTable.userId, userId), isNull(dreamsTable.archivedAt)));

  const [pref] = await db
    .select({ displayName: userPreferencesTable.displayName })
    .from(userPreferencesTable)
    .where(eq(userPreferencesTable.userId, userId));

  const escape = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]!);
  const name = pref?.displayName ?? "A Dreamer";
  const total = dreams.length;
  const lucid = dreams.filter((d) => d.lucid).length;
  const lucidPct = total > 0 ? Math.round((lucid / total) * 100) : 0;
  const archCounts: Record<string, number> = {};
  for (const d of dreams.filter((x) => x.analysisStatus === "complete")) {
    for (const a of d.archetypes) archCounts[a] = (archCounts[a] || 0) + 1;
  }
  const topArchetype = Object.entries(archCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "Self";
  const title = `${escape(name)}'s Dream DNA — NightLog`;
  const desc = `${escape(name)} has logged ${total} dream${total === 1 ? "" : "s"}. Top archetype: ${escape(topArchetype)}. Lucidity ${lucidPct}%.`;

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${title}</title>
<meta name="description" content="${desc}" />
<meta property="og:title" content="${title}" />
<meta property="og:description" content="${desc}" />
<meta property="og:type" content="profile" />
<meta property="og:url" content="${spaUrl}" />
<meta property="og:image" content="${ogImage}" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:type" content="image/svg+xml" />
<meta property="og:site_name" content="NightLog" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${title}" />
<meta name="twitter:description" content="${desc}" />
<meta name="twitter:image" content="${ogImage}" />
<link rel="canonical" href="${spaUrl}" />
<meta http-equiv="refresh" content="0; url=${spaUrl}" />
<style>body{margin:0;background:#0a0419;color:#fff;font-family:Helvetica,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;text-align:center;padding:24px}a{color:#a78bfa}</style>
</head>
<body>
<div>
<h1 style="font-family:Georgia,serif;font-weight:500">${title}</h1>
<p>${desc}</p>
<p><a href="${spaUrl}">Open Dream DNA →</a></p>
</div>
<script>window.location.replace(${JSON.stringify(spaUrl)});</script>
</body>
</html>`;

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=300");
  res.send(html);
});

router.get("/dna/:userId/og.svg", async (req, res): Promise<void> => {
  const userId = Array.isArray(req.params.userId) ? req.params.userId[0] : req.params.userId;

  const dreams = await db
    .select({
      symbols: dreamsTable.symbols,
      archetypes: dreamsTable.archetypes,
      lucid: dreamsTable.lucid,
      analysisStatus: dreamsTable.analysisStatus,
    })
    .from(dreamsTable)
    .where(and(eq(dreamsTable.userId, userId), isNull(dreamsTable.archivedAt)));

  const [pref] = await db
    .select({ displayName: userPreferencesTable.displayName })
    .from(userPreferencesTable)
    .where(eq(userPreferencesTable.userId, userId));

  const name = pref?.displayName ?? "A Dreamer";
  const total = dreams.length;
  const lucid = dreams.filter((d) => d.lucid).length;
  const lucidPct = total > 0 ? Math.round((lucid / total) * 100) : 0;

  const symbolCounts: Record<string, number> = {};
  const archetypeCounts: Record<string, number> = {};
  for (const d of dreams.filter((x) => x.analysisStatus === "complete")) {
    for (const s of d.symbols) symbolCounts[s] = (symbolCounts[s] || 0) + 1;
    for (const a of d.archetypes) archetypeCounts[a] = (archetypeCounts[a] || 0) + 1;
  }
  const topSymbols = Object.entries(symbolCounts).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([t]) => t);
  const topArchetype = Object.entries(archetypeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "Self";

  const escape = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]!);
  const palette = ["#8B5CF6", "#06B6D4", "#f59e0b", "#ec4899", "#10b981", "#3b82f6", "#a78bfa", "#fbbf24"];

  const cx = 350;
  const cy = 315;
  const ringR = 180;
  const archCount = Math.max(1, Math.min(8, Object.keys(archetypeCounts).length || 1));
  const arcs = Array.from({ length: archCount }).map((_, i) => {
    const a0 = (i / archCount) * Math.PI * 2 - Math.PI / 2;
    const a1 = ((i + 0.92) / archCount) * Math.PI * 2 - Math.PI / 2;
    const x0 = cx + Math.cos(a0) * ringR;
    const y0 = cy + Math.sin(a0) * ringR;
    const x1 = cx + Math.cos(a1) * ringR;
    const y1 = cy + Math.sin(a1) * ringR;
    const large = a1 - a0 > Math.PI ? 1 : 0;
    return `<path d="M ${x0} ${y0} A ${ringR} ${ringR} 0 ${large} 1 ${x1} ${y1}" stroke="${palette[i % palette.length]}" stroke-width="32" fill="none" stroke-linecap="round" opacity="0.9" />`;
  }).join("");

  const symbolText = topSymbols.map((s, i) => {
    const angle = (i / Math.max(8, topSymbols.length)) * Math.PI * 2;
    const r = 80 + (i % 3) * 22;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" fill="${palette[i % palette.length]}" font-size="${14 + (i % 3) * 2}" font-family="Georgia, serif" opacity="0.95">${escape(s)}</text>`;
  }).join("");

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="bg" cx="30%" cy="50%" r="80%">
      <stop offset="0%" stop-color="#1a0b3d" />
      <stop offset="60%" stop-color="#0a0419" />
      <stop offset="100%" stop-color="#000" />
    </radialGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#8B5CF6" stop-opacity="0.5" />
      <stop offset="100%" stop-color="#000" stop-opacity="0" />
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)" />
  <circle cx="${cx}" cy="${cy}" r="280" fill="url(#glow)" />
  ${arcs}
  ${symbolText}
  <circle cx="${cx}" cy="${cy}" r="56" fill="rgba(0,0,0,0.7)" stroke="rgba(255,255,255,0.2)" stroke-width="1" />
  <text x="${cx}" y="${cy - 4}" text-anchor="middle" fill="white" font-size="32" font-family="Georgia, serif" font-weight="500">${lucidPct}%</text>
  <text x="${cx}" y="${cy + 22}" text-anchor="middle" fill="rgba(255,255,255,0.55)" font-size="11" font-family="Helvetica, sans-serif" letter-spacing="3">LUCID</text>

  <text x="720" y="200" fill="rgba(255,255,255,0.55)" font-size="16" font-family="Helvetica, sans-serif" letter-spacing="6">SUBCONSCIOUS FINGERPRINT</text>
  <text x="720" y="270" fill="white" font-size="56" font-family="Georgia, serif" font-weight="500">${escape(name)}'s</text>
  <text x="720" y="335" fill="white" font-size="56" font-family="Georgia, serif" font-style="italic" font-weight="500">Dream DNA</text>
  <text x="720" y="395" fill="rgba(255,255,255,0.7)" font-size="22" font-family="Helvetica, sans-serif">${total} dream${total === 1 ? "" : "s"} · top archetype: ${escape(topArchetype)}</text>

  <g transform="translate(720, 470)">
    <circle cx="18" cy="18" r="18" fill="#8B5CF6" opacity="0.3" />
    <text x="18" y="24" text-anchor="middle" fill="#C4B5FD" font-size="20" font-family="Georgia, serif">☾</text>
    <text x="50" y="25" fill="white" font-size="22" font-family="Georgia, serif" font-weight="600">NightLog</text>
    <text x="50" y="48" fill="rgba(255,255,255,0.5)" font-size="13" font-family="Helvetica, sans-serif">Map your own subconscious</text>
  </g>
</svg>`;

  res.setHeader("Content-Type", "image/svg+xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=300");
  res.send(svg);
});

router.get("/dna/:userId", async (req, res): Promise<void> => {
  const userId = Array.isArray(req.params.userId) ? req.params.userId[0] : req.params.userId;

  const dreams = await db
    .select({
      symbols: dreamsTable.symbols,
      emotions: dreamsTable.emotions,
      archetypes: dreamsTable.archetypes,
      mood: dreamsTable.mood,
      lucid: dreamsTable.lucid,
      dreamedAt: dreamsTable.dreamedAt,
      analysisStatus: dreamsTable.analysisStatus,
    })
    .from(dreamsTable)
    .where(and(eq(dreamsTable.userId, userId), isNull(dreamsTable.archivedAt)))
    .orderBy(desc(dreamsTable.dreamedAt));

  if (dreams.length === 0) {
    res.status(404).json({ error: "No dream profile found" });
    return;
  }

  const [pref] = await db
    .select({ displayName: userPreferencesTable.displayName })
    .from(userPreferencesTable)
    .where(eq(userPreferencesTable.userId, userId));

  const analyzed = dreams.filter((d) => d.analysisStatus === "complete");
  const symbolCounts: Record<string, number> = {};
  const emotionCounts: Record<string, number> = {};
  const archetypeCounts: Record<string, number> = {};
  const moodCounts: Record<string, number> = {};
  let lucidCount = 0;

  for (const d of dreams) {
    if (d.lucid) lucidCount++;
    if (d.mood) moodCounts[d.mood] = (moodCounts[d.mood] || 0) + 1;
  }
  for (const d of analyzed) {
    for (const s of d.symbols) symbolCounts[s] = (symbolCounts[s] || 0) + 1;
    for (const e of d.emotions) emotionCounts[e] = (emotionCounts[e] || 0) + 1;
    for (const a of d.archetypes) archetypeCounts[a] = (archetypeCounts[a] || 0) + 1;
  }

  const top = (m: Record<string, number>, n: number) =>
    Object.entries(m)
      .sort((a, b) => b[1] - a[1])
      .slice(0, n)
      .map(([tag, count]) => ({ tag, count }));

  const sortedDates = dreams.map((d) => d.dreamedAt).sort().reverse();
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
    userId,
    displayName: pref?.displayName ?? null,
    totalDreams: dreams.length,
    analyzedDreams: analyzed.length,
    lucidDreams: lucidCount,
    lucidityRate: dreams.length > 0 ? Math.round((lucidCount / dreams.length) * 100) : 0,
    streakDays,
    topSymbols: top(symbolCounts, 12),
    topEmotions: top(emotionCounts, 8),
    topArchetypes: top(archetypeCounts, 6),
    topMoods: top(moodCounts, 6),
    firstDreamAt: sortedDates[sortedDates.length - 1] ?? null,
  });
});

export default router;
