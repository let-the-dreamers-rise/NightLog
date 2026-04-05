import { Layout } from "@/components/layout";
import { useGetDreamStats } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Moon, Sparkles, Zap, Flame, TrendingUp } from "lucide-react";
import { format } from "date-fns";

function StatCard({ label, value, icon: Icon, accent }: { label: string; value: number | string; icon: React.ElementType; accent?: boolean }) {
  return (
    <Card className={`bg-card/40 border-white/5 ${accent ? "border-primary/20" : ""}`}>
      <CardContent className="p-5 flex items-center gap-4">
        <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
          <Icon className="h-6 w-6 text-primary" />
        </div>
        <div>
          <p className="text-3xl font-bold font-serif text-foreground" data-testid={`stat-${label.toLowerCase().replace(/\s/g, "-")}`}>{value}</p>
          <p className="text-sm text-muted-foreground">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function TagBar({ tag, count, max, color }: { tag: string; count: number; max: number; color: string }) {
  const pct = max > 0 ? Math.round((count / max) * 100) : 0;
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span className="text-foreground capitalize">{tag}</span>
        <span className="text-muted-foreground">{count}</span>
      </div>
      <div className="h-2 rounded-full bg-white/5 overflow-hidden">
        <div className={`h-full rounded-full ${color} transition-all duration-700`} style={{ width: `${pct}%` }} />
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
          <div className="h-8 w-48 bg-card/50 rounded" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1,2,3,4].map(i => <div key={i} className="h-24 bg-card/30 rounded-xl" />)}
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {[1,2,3].map(i => <div key={i} className="h-48 bg-card/20 rounded-xl" />)}
          </div>
        </div>
      </Layout>
    );
  }

  if (!stats) return <Layout><div className="py-20 text-center text-muted-foreground">Could not load stats.</div></Layout>;

  const maxEmotion = stats.topEmotions[0]?.count ?? 1;
  const maxSymbol = stats.topSymbols[0]?.count ?? 1;
  const maxArchetype = stats.topArchetypes[0]?.count ?? 1;

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-serif font-medium tracking-tight mb-1">Your Mind</h1>
          <p className="text-muted-foreground">Patterns from your subconscious.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Total Dreams" value={stats.totalDreams} icon={Moon} />
          <StatCard label="Analyzed" value={stats.analyzedDreams} icon={Sparkles} accent />
          <StatCard label="Lucid Dreams" value={stats.lucidDreams} icon={Zap} />
          <StatCard label="Day Streak" value={stats.streakDays} icon={Flame} />
        </div>

        {stats.totalDreams === 0 && (
          <Card className="bg-card/30 border-white/5">
            <CardContent className="p-12 text-center">
              <Moon className="h-12 w-12 text-primary/30 mx-auto mb-4" />
              <h3 className="font-serif text-xl font-medium mb-2">Your dream map is empty</h3>
              <p className="text-muted-foreground mb-6">Record your first dream to begin discovering patterns.</p>
              <Link href="/journal/new">
                <Button className="bg-primary/80 hover:bg-primary text-white">Record a Dream</Button>
              </Link>
            </CardContent>
          </Card>
        )}

        {stats.analyzedDreams > 0 && (
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="bg-card/40 border-white/5">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" /> Top Emotions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {stats.topEmotions.slice(0, 6).map(({ tag, count }) => (
                  <TagBar key={tag} tag={tag} count={count} max={maxEmotion} color="bg-accent" />
                ))}
                {stats.topEmotions.length === 0 && <p className="text-muted-foreground text-sm">No emotions recorded yet.</p>}
              </CardContent>
            </Card>

            <Card className="bg-card/40 border-white/5">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  <Sparkles className="h-4 w-4" /> Top Symbols
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {stats.topSymbols.slice(0, 6).map(({ tag, count }) => (
                  <TagBar key={tag} tag={tag} count={count} max={maxSymbol} color="bg-primary" />
                ))}
                {stats.topSymbols.length === 0 && <p className="text-muted-foreground text-sm">No symbols recorded yet.</p>}
              </CardContent>
            </Card>

            <Card className="bg-card/40 border-white/5">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  <Moon className="h-4 w-4" /> Archetypes
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {stats.topArchetypes.slice(0, 6).map(({ tag, count }) => (
                  <TagBar key={tag} tag={tag} count={count} max={maxArchetype} color="bg-secondary-foreground/30" />
                ))}
                {stats.topArchetypes.length === 0 && <p className="text-muted-foreground text-sm">No archetypes recorded yet.</p>}
              </CardContent>
            </Card>
          </div>
        )}

        {stats.recentDreams.length > 0 && (
          <div>
            <h2 className="font-serif text-xl font-medium mb-4">Recent Dreams</h2>
            <div className="space-y-3">
              {stats.recentDreams.map(dream => (
                <Link key={dream.id} href={`/journal/${dream.id}`}>
                  <Card className="bg-card/30 hover:bg-card/50 border-white/5 hover:border-white/10 transition-all cursor-pointer">
                    <CardContent className="p-4 flex items-center gap-4">
                      {dream.imageUrl ? (
                        <img src={dream.imageUrl} alt="" className="h-12 w-12 rounded-lg object-cover flex-shrink-0" />
                      ) : (
                        <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <Moon className="h-6 w-6 text-primary/40" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground truncate">{dream.title}</p>
                        <p className="text-sm text-muted-foreground">{format(new Date(dream.dreamedAt), "MMM d, yyyy")}</p>
                      </div>
                      {dream.analysisStatus === "complete" && (
                        <Sparkles className="h-4 w-4 text-primary flex-shrink-0" />
                      )}
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
