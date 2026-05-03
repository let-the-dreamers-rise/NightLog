import { useEffect } from "react";
import { useParams, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { fetchDnaProfile, type DnaProfile } from "@/lib/extras-api";
import { Moon, Sparkles, Eye, Flame, Share2, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

const ARCHETYPE_PALETTE = ["#8B5CF6", "#06B6D4", "#f59e0b", "#ec4899", "#10b981", "#3b82f6"];
const EMOTION_PALETTE = ["#fbbf24", "#34d399", "#fb923c", "#ef4444", "#60a5fa", "#a78bfa", "#f472b6", "#94a3b8"];

function Fingerprint({ profile }: { profile: DnaProfile }) {
  const size = 360;
  const cx = size / 2;
  const cy = size / 2;
  const ringRadius = 130;
  const archetypes = profile.topArchetypes.length > 0 ? profile.topArchetypes : [{ tag: "Self", count: 1 }];
  const totalArchCount = archetypes.reduce((s, a) => s + a.count, 0) || 1;

  let acc = 0;
  const archSegments = archetypes.map((a, i) => {
    const start = (acc / totalArchCount) * Math.PI * 2 - Math.PI / 2;
    acc += a.count;
    const end = (acc / totalArchCount) * Math.PI * 2 - Math.PI / 2;
    return {
      tag: a.tag,
      color: ARCHETYPE_PALETTE[i % ARCHETYPE_PALETTE.length],
      d: describeArc(cx, cy, ringRadius, start, end),
    };
  });

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-[420px] mx-auto">
      <defs>
        <radialGradient id="dna-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.4" />
          <stop offset="60%" stopColor="#06B6D4" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <filter id="dna-blur"><feGaussianBlur stdDeviation="6" /></filter>
      </defs>

      {/* Background glow */}
      <circle cx={cx} cy={cy} r={size / 2} fill="url(#dna-glow)" />

      {/* Outer mood ring (rotating dots) */}
      {profile.topMoods.slice(0, 24).map((_, i) => {
        const angle = (i / Math.max(8, profile.topMoods.length)) * Math.PI * 2;
        const r = 165;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        return <circle key={i} cx={x} cy={y} r={2} fill="rgba(255,255,255,0.4)" />;
      })}

      {/* Archetype ring */}
      {archSegments.map((s, i) => (
        <path
          key={i}
          d={s.d}
          stroke={s.color}
          strokeWidth={26}
          fill="none"
          strokeLinecap="round"
          opacity={0.9}
          style={{ filter: `drop-shadow(0 0 8px ${s.color})` }}
        />
      ))}

      {/* Symbol cloud (inside ring) */}
      {profile.topSymbols.slice(0, 12).map((s, i) => {
        const angle = (i / 12) * Math.PI * 2;
        const r = 60 + (i % 3) * 18;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        const fontSize = 9 + Math.min(8, s.count * 1.2);
        return (
          <text
            key={s.tag}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="middle"
            fill={EMOTION_PALETTE[i % EMOTION_PALETTE.length]}
            fontSize={fontSize}
            fontFamily="Plus Jakarta Sans"
            opacity={0.85}
            style={{ filter: `drop-shadow(0 0 4px ${EMOTION_PALETTE[i % EMOTION_PALETTE.length]})` }}
          >
            {s.tag}
          </text>
        );
      })}

      {/* Center: lucidity % */}
      <circle cx={cx} cy={cy} r={42} fill="rgba(0,0,0,0.55)" stroke="rgba(255,255,255,0.15)" />
      <text x={cx} y={cy - 4} textAnchor="middle" fill="white" fontSize="22" fontFamily="Playfair Display" fontWeight="500">
        {profile.lucidityRate}%
      </text>
      <text x={cx} y={cy + 14} textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="8" fontFamily="Plus Jakarta Sans" letterSpacing="2">
        LUCID
      </text>
    </svg>
  );
}

function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number): string {
  const startX = cx + Math.cos(startAngle) * r;
  const startY = cy + Math.sin(startAngle) * r;
  const endX = cx + Math.cos(endAngle) * r;
  const endY = cy + Math.sin(endAngle) * r;
  const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
  return `M ${startX} ${startY} A ${r} ${r} 0 ${largeArc} 1 ${endX} ${endY}`;
}

export default function Dna() {
  const { username } = useParams<{ username: string }>();
  const { data, isLoading, error } = useQuery<DnaProfile>({
    queryKey: ["dna", username],
    queryFn: () => fetchDnaProfile(username!),
    enabled: !!username,
    retry: false,
  });
  const { toast } = useToast();

  useEffect(() => {
    if (!data) return;
    const name = data.displayName ?? "A dreamer";
    document.title = `${name}'s Dream DNA · NightLog`;
    const desc = `${name} has logged ${data.totalDreams} dreams. Top archetype: ${data.topArchetypes[0]?.tag ?? "—"}. Lucidity ${data.lucidityRate}%.`;
    const apiBase = import.meta.env.VITE_API_BASE_URL ?? `${window.location.origin}/api`;
    const ogImage = `${apiBase.replace(/\/$/, "")}/dna/${encodeURIComponent(username!)}/og.svg`;
    const pageUrl = window.location.href;

    const ensure = (selector: string, attrs: Record<string, string>) => {
      let el = document.head.querySelector<HTMLMetaElement>(selector);
      if (!el) {
        el = document.createElement("meta");
        document.head.appendChild(el);
      }
      Object.entries(attrs).forEach(([k, v]) => el!.setAttribute(k, v));
    };
    ensure('meta[property="og:title"]', { property: "og:title", content: `${name}'s Dream DNA — NightLog` });
    ensure('meta[property="og:description"]', { property: "og:description", content: desc });
    ensure('meta[property="og:type"]', { property: "og:type", content: "profile" });
    ensure('meta[property="og:url"]', { property: "og:url", content: pageUrl });
    ensure('meta[property="og:image"]', { property: "og:image", content: ogImage });
    ensure('meta[property="og:image:width"]', { property: "og:image:width", content: "1200" });
    ensure('meta[property="og:image:height"]', { property: "og:image:height", content: "630" });
    ensure('meta[property="og:image:type"]', { property: "og:image:type", content: "image/svg+xml" });
    ensure('meta[name="twitter:card"]', { name: "twitter:card", content: "summary_large_image" });
    ensure('meta[name="twitter:title"]', { name: "twitter:title", content: `${name}'s Dream DNA — NightLog` });
    ensure('meta[name="twitter:description"]', { name: "twitter:description", content: desc });
    ensure('meta[name="twitter:image"]', { name: "twitter:image", content: ogImage });
  }, [data, username]);

  function copyShare() {
    const apiBase = import.meta.env.VITE_API_BASE_URL ?? `${window.location.origin}/api`;
    const shareUrl = `${apiBase.replace(/\/$/, "")}/dna/${encodeURIComponent(username!)}/share`;
    navigator.clipboard.writeText(shareUrl);
    toast({ title: "Link copied", description: "Share your subconscious fingerprint." });
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-center px-4">
        <div>
          <Moon className="h-14 w-14 text-primary/30 mx-auto mb-4" />
          <h1 className="text-2xl font-serif font-medium mb-2">No DNA profile yet</h1>
          <p className="text-muted-foreground mb-6">This dreamer hasn't recorded any dreams.</p>
          <Link href={`${basePath}/`}>
            <Button variant="outline" className="border-white/10">Back to NightLog</Button>
          </Link>
        </div>
      </div>
    );
  }

  const name = data.displayName ?? "Anonymous Dreamer";

  return (
    <div className="min-h-screen bg-background text-foreground relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-primary/15 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-accent/10 rounded-full blur-[140px] pointer-events-none" />

      <header className="relative z-10 px-6 py-5 flex items-center justify-between border-b border-white/5">
        <Link href={`${basePath}/`}>
          <div className="flex items-center gap-2 cursor-pointer">
            <div className="h-8 w-8 rounded-xl bg-primary/20 flex items-center justify-center border border-primary/30">
              <Moon className="h-4 w-4 text-primary" />
            </div>
            <span className="font-serif text-lg font-semibold">NightLog</span>
          </div>
        </Link>
        <Link href={`${basePath}/sign-up`}>
          <Button size="sm" className="bg-primary text-white hover:bg-primary/90">Map your own</Button>
        </Link>
      </header>

      <main className="relative z-10 max-w-4xl mx-auto px-6 py-12">
        <div className="text-center mb-10">
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground/70 mb-3">Subconscious Fingerprint</p>
          <h1 className="font-serif text-4xl md:text-5xl font-medium tracking-tight mb-3">
            <span style={{
              background: "linear-gradient(135deg, hsl(260 85% 75%), hsl(190 95% 65%))",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}>{name}</span>'s Dream DNA
          </h1>
          <p className="text-muted-foreground">
            {data.totalDreams} dream{data.totalDreams !== 1 ? "s" : ""} · {data.analyzedDreams} analyzed
            {data.firstDreamAt && ` · since ${new Date(data.firstDreamAt).toLocaleDateString(undefined, { month: "short", year: "numeric" })}`}
          </p>
        </div>

        <div className="rounded-3xl p-8 md:p-12 mb-8 relative overflow-hidden" style={{
          background: "linear-gradient(135deg, rgba(139,92,246,0.1), rgba(6,182,212,0.05))",
          border: "1px solid rgba(139,92,246,0.2)",
        }}>
          <Fingerprint profile={data} />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          <StatTile icon={Moon} label="Total Dreams" value={data.totalDreams} />
          <StatTile icon={Sparkles} label="Analyzed" value={data.analyzedDreams} />
          <StatTile icon={Eye} label="Lucid Rate" value={`${data.lucidityRate}%`} />
          <StatTile icon={Flame} label="Streak" value={`${data.streakDays}d`} />
        </div>

        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <TagPanel title="Top Archetypes" tags={data.topArchetypes.slice(0, 5)} color="#06B6D4" />
          <TagPanel title="Recurring Symbols" tags={data.topSymbols.slice(0, 8)} color="#8B5CF6" />
          <TagPanel title="Dream Emotions" tags={data.topEmotions.slice(0, 6)} color="#f59e0b" />
        </div>

        <div className="text-center space-y-3">
          <Button onClick={copyShare} className="bg-primary text-white hover:bg-primary/90 rounded-full px-8 gap-2" data-testid="dna-share-button">
            <Share2 className="h-4 w-4" /> Copy share link
          </Button>
          <p className="text-xs text-muted-foreground/60">Share your subconscious fingerprint with the world.</p>
        </div>

        <div className="mt-12 rounded-2xl bg-gradient-to-br from-primary/15 to-accent/10 border border-primary/20 p-8 text-center">
          <h2 className="font-serif text-2xl font-medium mb-2">Map your own subconscious</h2>
          <p className="text-muted-foreground mb-5">Every dream you record builds your unique psychological fingerprint.</p>
          <Link href={`${basePath}/sign-up`}>
            <Button size="lg" className="bg-primary text-white hover:bg-primary/90 rounded-full px-8 group">
              Get your Dream DNA <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}

function StatTile({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string | number }) {
  return (
    <div className="rounded-2xl bg-card/40 border border-white/5 p-4 text-center">
      <Icon className="h-4 w-4 text-primary mx-auto mb-2" />
      <div className="text-2xl font-serif font-medium text-foreground">{value}</div>
      <div className="text-xs text-muted-foreground/70 uppercase tracking-wider mt-0.5">{label}</div>
    </div>
  );
}

function TagPanel({ title, tags, color }: { title: string; tags: { tag: string; count: number }[]; color: string }) {
  return (
    <div className="rounded-2xl bg-card/40 border border-white/5 p-5">
      <h3 className="text-xs uppercase tracking-wider font-semibold text-muted-foreground mb-3">{title}</h3>
      {tags.length === 0 ? (
        <p className="text-xs text-muted-foreground/50">—</p>
      ) : (
        <ul className="space-y-2">
          {tags.map((t) => (
            <li key={t.tag} className="flex items-center justify-between text-sm">
              <span className="text-foreground/90">{t.tag}</span>
              <div className="flex items-center gap-2">
                <div className="h-1 w-12 rounded-full bg-white/5 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${Math.min(100, (t.count / tags[0].count) * 100)}%`, background: color }}
                  />
                </div>
                <span className="text-xs text-muted-foreground/60 tabular-nums w-4 text-right">{t.count}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
