import { Layout } from "@/components/layout";
import { useGetDreamStats } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Moon, Sparkles, Zap, Flame, TrendingUp, Plus, ArrowRight, Brain } from "lucide-react";
import { format } from "date-fns";

function StatCard({
  label,
  value,
  icon: Icon,
  color = "primary",
  suffix = "",
}: {
  label: string;
  value: number | string;
  icon: React.ElementType;
  color?: "primary" | "accent" | "emerald" | "rose";
  suffix?: string;
}) {
  const colorMap = {
    primary: { bg: "bg-primary/12 border-primary/20", icon: "text-primary", text: "text-primary" },
    accent: { bg: "bg-accent/12 border-accent/20", icon: "text-accent", text: "text-accent" },
    emerald: { bg: "bg-emerald-500/12 border-emerald-500/20", icon: "text-emerald-400", text: "text-emerald-400" },
    rose: { bg: "bg-rose-500/12 border-rose-500/20", icon: "text-rose-400", text: "text-rose-400" },
  };
  const c = colorMap[color];

  return (
    <div className={`glass-card card-shimmer rounded-2xl p-5 border ${c.bg} relative overflow-hidden group card-hover`}>
      <div className="absolute top-0 right-0 w-20 h-20 rounded-full blur-2xl opacity-20 group-hover:opacity-40 transition-opacity"
        style={{ background: `radial-gradient(circle, currentColor, transparent)` }} />
      <div className={`h-10 w-10 rounded-xl ${c.bg} border flex items-center justify-center mb-4`}>
        <Icon className={`h-5 w-5 ${c.icon}`} />
      </div>
      <div className="stat-number text-foreground" data-testid={`stat-${label.toLowerCase().replace(/\s/g, "-")}`}>
        {value}{suffix}
      </div>
      <p className="text-xs text-muted-foreground mt-1 font-medium uppercase tracking-wider">{label}</p>
    </div>
  );
}

function TagBar({
  tag,
  count,
  max,
  color,
}: {
  tag: string;
  count: number;
  max: number;
  color: "primary" | "accent" | "violet";
}) {
  const pct = max > 0 ? Math.round((count / max) * 100) : 0;
  const barColor = {
    primary: "from-primary/80 to-primary/40",
    accent: "from-accent/80 to-accent/40",
    violet: "from-violet-500/80 to-violet-500/40",
  }[color];

  return (
    <div className="space-y-1.5 group">
      <div className="flex justify-between text-sm items-center">
        <span className="text-foreground capitalize font-medium text-xs">{tag}</span>
        <span className="text-muted-foreground text-xs tabular-nums">{count}</span>
      </div>
      <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${barColor} transition-all duration-700 ease-out`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { data: stats, isLoading } = useGetDreamStats();

  if (isLoading) {
    return (
      <Layout>
        <div className="animate-pulse space-y-6">
          <div className="h-8 w-56 bg-card/50 rounded-xl" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-28 bg-card/30 rounded-2xl" />
            ))}
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-56 bg-card/20 rounded-2xl" />
            ))}
          </div>
        </div>
      </Layout>
    );
  }

  if (!stats)
    return (
      <Layout>
        <div className="py-20 text-center text-muted-foreground">Could not load stats.</div>
      </Layout>
    );

  const maxEmotion = stats.topEmotions[0]?.count ?? 1;
  const maxSymbol = stats.topSymbols[0]?.count ?? 1;
  const maxArchetype = stats.topArchetypes[0]?.count ?? 1;

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.15em] text-muted-foreground/60 font-medium mb-1">
              Your Mind
            </p>
            <h1 className="text-3xl font-serif font-medium tracking-tight text-foreground">
              Dream Insights
            </h1>
            <p className="text-sm text-muted-foreground mt-1">Patterns from your subconscious</p>
          </div>
          <Link href="/journal/new">
            <Button className="bg-primary/90 text-white hover:bg-primary shadow-lg shadow-primary/20 rounded-xl gap-2 hidden md:flex">
              <Plus className="h-4 w-4" /> Record Dream
            </Button>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Total Dreams" value={stats.totalDreams} icon={Moon} color="primary" />
          <StatCard label="Analyzed" value={stats.analyzedDreams} icon={Sparkles} color="accent" />
          <StatCard label="Lucid Dreams" value={stats.lucidDreams} icon={Zap} color="emerald" />
          <StatCard label="Day Streak" value={stats.streakDays} icon={Flame} color="rose" suffix={stats.streakDays > 0 ? "🔥" : ""} />
        </div>

        {/* Empty state */}
        {stats.totalDreams === 0 && (
          <div
            className="rounded-3xl p-12 text-center"
            style={{
              background: "linear-gradient(135deg, rgba(139,92,246,0.08), rgba(139,92,246,0.03))",
              border: "1px solid rgba(139,92,246,0.15)",
            }}
          >
            <div className="h-20 w-20 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-6 animate-float">
              <Moon className="h-10 w-10 text-primary/50" />
            </div>
            <h3 className="font-serif text-2xl font-medium mb-3">Your dream map is empty</h3>
            <p className="text-muted-foreground max-w-sm mx-auto mb-8 leading-relaxed">
              Record your first dream to begin discovering the patterns of your subconscious mind.
            </p>
            <Link href="/journal/new">
              <Button className="bg-primary text-white hover:bg-primary/90 shadow-lg shadow-primary/25 rounded-full px-8">
                Record First Dream
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        )}

        {/* Charts */}
        {stats.analyzedDreams > 0 && (
          <div className="grid md:grid-cols-3 gap-5">
            {[
              {
                title: "Top Emotions",
                icon: Flame,
                color: "accent" as const,
                items: stats.topEmotions,
                max: maxEmotion,
                barColor: "accent" as const,
                empty: "No emotions recorded yet.",
              },
              {
                title: "Top Symbols",
                icon: Sparkles,
                color: "primary" as const,
                items: stats.topSymbols,
                max: maxSymbol,
                barColor: "primary" as const,
                empty: "No symbols recorded yet.",
              },
              {
                title: "Archetypes",
                icon: Brain,
                color: "violet" as const,
                items: stats.topArchetypes,
                max: maxArchetype,
                barColor: "violet" as const,
                empty: "No archetypes recorded yet.",
              },
            ].map((section) => {
              const Icon = section.icon;
              return (
                <div key={section.title} className="glass-card rounded-2xl p-5 border border-white/5">
                  <div className="flex items-center gap-2 mb-5">
                    <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Icon className="h-3.5 w-3.5 text-primary" />
                    </div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      {section.title}
                    </h3>
                  </div>
                  <div className="space-y-3.5">
                    {section.items.slice(0, 6).map(({ tag, count }) => (
                      <TagBar
                        key={tag}
                        tag={tag}
                        count={count}
                        max={section.max}
                        color={section.barColor}
                      />
                    ))}
                    {section.items.length === 0 && (
                      <p className="text-muted-foreground text-sm">{section.empty}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Recent Dreams */}
        {stats.recentDreams.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-serif text-xl font-medium">Recent Dreams</h2>
              <Link href="/journal">
                <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground gap-1">
                  View all <ArrowRight className="h-3 w-3" />
                </Button>
              </Link>
            </div>
            <div className="space-y-3">
              {stats.recentDreams.map((dream) => (
                <Link key={dream.id} href={`/journal/${dream.id}`}>
                  <div className="glass-card rounded-2xl overflow-hidden hover:border-white/10 transition-all duration-300 cursor-pointer group card-hover flex items-center gap-4 p-4">
                    {dream.imageUrl ? (
                      <img
                        src={dream.imageUrl}
                        alt=""
                        className="h-14 w-14 rounded-xl object-cover flex-shrink-0 opacity-80 group-hover:opacity-100 transition-opacity"
                      />
                    ) : (
                      <div className="h-14 w-14 rounded-xl bg-primary/10 border border-primary/15 flex items-center justify-center flex-shrink-0">
                        <Moon className="h-7 w-7 text-primary/30 group-hover:text-primary/50 transition-colors" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-serif font-medium text-foreground truncate group-hover:text-primary transition-colors">
                        {dream.title}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {format(new Date(dream.dreamedAt), "MMMM d, yyyy")}
                      </p>
                    </div>
                    {dream.analysisStatus === "complete" && (
                      <span className="flex-shrink-0 px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs flex items-center gap-1">
                        <Sparkles className="h-3 w-3" /> Analyzed
                      </span>
                    )}
                    <TrendingUp className="h-4 w-4 text-muted-foreground/30 group-hover:text-primary/50 transition-colors flex-shrink-0" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
