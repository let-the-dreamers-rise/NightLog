import { Layout } from "@/components/layout";
import { useGetDreamStats } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Moon, Sparkles, Zap, Flame, TrendingUp, Plus, ArrowRight, Brain, Eye } from "lucide-react";
import { format } from "date-fns";
import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from "recharts";
import { motion } from "framer-motion";
import { TonightsBriefCard } from "@/components/tonights-brief";
import { Network } from "lucide-react";

function StatCard({
  label,
  value,
  icon: Icon,
  color = "primary",
  suffix = "",
  delay = 0,
}: {
  label: string;
  value: number | string;
  icon: React.ElementType;
  color?: "primary" | "accent" | "emerald" | "rose";
  suffix?: string;
  delay?: number;
}) {
  const colorMap = {
    primary: {
      bg: "bg-primary/10 border-primary/20",
      icon: "text-primary",
      glow: "rgba(139,92,246,0.15)",
    },
    accent: {
      bg: "bg-accent/10 border-accent/20",
      icon: "text-accent",
      glow: "rgba(167,139,250,0.15)",
    },
    emerald: {
      bg: "bg-emerald-500/10 border-emerald-500/20",
      icon: "text-emerald-400",
      glow: "rgba(52,211,153,0.15)",
    },
    rose: {
      bg: "bg-rose-500/10 border-rose-500/20",
      icon: "text-rose-400",
      glow: "rgba(251,113,133,0.15)",
    },
  };
  const c = colorMap[color];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className={`glass-card rounded-2xl p-5 border ${c.bg} relative overflow-hidden group card-hover`}
      style={{
        boxShadow: `0 0 40px ${c.glow}`,
      }}
    >
      <div className={`h-10 w-10 rounded-xl ${c.bg} border flex items-center justify-center mb-4`}>
        <Icon className={`h-5 w-5 ${c.icon}`} />
      </div>
      <div className="text-3xl font-bold text-foreground font-serif" data-testid={`stat-${label.toLowerCase().replace(/\s/g, "-")}`}>
        {value}{suffix}
      </div>
      <p className="text-xs text-muted-foreground mt-1 font-medium uppercase tracking-wider">{label}</p>
    </motion.div>
  );
}

const EMOTION_COLORS = ["#8B5CF6", "#A78BFA", "#C4B5FD", "#7C3AED", "#6D28D9", "#5B21B6"];
const ARCHETYPE_COLORS = ["#06B6D4", "#22D3EE", "#67E8F9", "#0891B2", "#0E7490", "#155E75"];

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
          <div className="grid md:grid-cols-2 gap-5">
            {[1, 2].map((i) => (
              <div key={i} className="h-72 bg-card/20 rounded-2xl" />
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

  const radarData = stats.topEmotions.slice(0, 6).map(({ tag, count }) => ({
    subject: tag.charAt(0).toUpperCase() + tag.slice(1),
    value: count,
  }));

  const archetypeBarData = stats.topArchetypes.slice(0, 6).map(({ tag, count }) => ({
    name: tag.charAt(0).toUpperCase() + tag.slice(1),
    value: count,
  }));

  const symbolBarData = stats.topSymbols.slice(0, 6).map(({ tag, count }) => ({
    name: tag.charAt(0).toUpperCase() + tag.slice(1),
    value: count,
  }));

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex items-start justify-between"
        >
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
        </motion.div>

        {/* Tonight's Brief */}
        {stats.totalDreams > 0 && <TonightsBriefCard />}

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Total Dreams" value={stats.totalDreams} icon={Moon} color="primary" delay={0.05} />
          <StatCard label="Analyzed" value={stats.analyzedDreams} icon={Sparkles} color="accent" delay={0.1} />
          <StatCard label="Lucid Dreams" value={stats.lucidDreams} icon={Eye} color="emerald" delay={0.15} />
          <StatCard label="Day Streak" value={stats.streakDays} icon={Flame} color="rose" suffix={stats.streakDays > 0 ? "🔥" : ""} delay={0.2} />
        </div>

        {/* Empty state */}
        {stats.totalDreams === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.25 }}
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
          </motion.div>
        )}

        {/* Charts */}
        {stats.analyzedDreams > 0 && (
          <div className="grid md:grid-cols-2 gap-5">
            {/* Emotions Radar Chart */}
            {radarData.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.25 }}
                className="glass-card rounded-2xl p-5 border border-white/5"
              >
                <div className="flex items-center gap-2 mb-4">
                  <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Flame className="h-3.5 w-3.5 text-primary" />
                  </div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Emotional Landscape
                  </h3>
                </div>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={radarData} margin={{ top: 10, right: 20, bottom: 10, left: 20 }}>
                      <PolarGrid
                        stroke="rgba(255,255,255,0.06)"
                        radialLines={false}
                      />
                      <PolarAngleAxis
                        dataKey="subject"
                        tick={{ fill: "rgba(255,255,255,0.45)", fontSize: 10, fontFamily: "Plus Jakarta Sans" }}
                      />
                      <Radar
                        dataKey="value"
                        stroke="#8B5CF6"
                        fill="#8B5CF6"
                        fillOpacity={0.25}
                        strokeWidth={2}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
            )}

            {/* Symbols Bar Chart */}
            {symbolBarData.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="glass-card rounded-2xl p-5 border border-white/5"
              >
                <div className="flex items-center gap-2 mb-4">
                  <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Sparkles className="h-3.5 w-3.5 text-primary" />
                  </div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Dream Symbols
                  </h3>
                </div>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={symbolBarData}
                      layout="vertical"
                      margin={{ top: 0, right: 20, bottom: 0, left: 10 }}
                    >
                      <XAxis type="number" hide />
                      <YAxis
                        type="category"
                        dataKey="name"
                        width={80}
                        tick={{ fill: "rgba(255,255,255,0.5)", fontSize: 11, fontFamily: "Plus Jakarta Sans" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          background: "rgba(14,13,28,0.95)",
                          border: "1px solid rgba(255,255,255,0.08)",
                          borderRadius: "8px",
                          color: "#fff",
                          fontSize: "12px",
                        }}
                        cursor={{ fill: "rgba(255,255,255,0.03)" }}
                        labelStyle={{ color: "rgba(255,255,255,0.7)" }}
                      />
                      <Bar dataKey="value" radius={[0, 6, 6, 0]} maxBarSize={18}>
                        {symbolBarData.map((_, i) => (
                          <Cell key={i} fill={EMOTION_COLORS[i % EMOTION_COLORS.length]} fillOpacity={0.85} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
            )}

            {/* Archetypes */}
            {archetypeBarData.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.35 }}
                className="glass-card rounded-2xl p-5 border border-white/5 md:col-span-2"
              >
                <div className="flex items-center gap-2 mb-4">
                  <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Brain className="h-3.5 w-3.5 text-primary" />
                  </div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Jungian Archetypes
                  </h3>
                </div>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={archetypeBarData} margin={{ top: 0, right: 20, bottom: 0, left: 20 }}>
                      <XAxis
                        dataKey="name"
                        tick={{ fill: "rgba(255,255,255,0.5)", fontSize: 10, fontFamily: "Plus Jakarta Sans" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis hide />
                      <Tooltip
                        contentStyle={{
                          background: "rgba(14,13,28,0.95)",
                          border: "1px solid rgba(255,255,255,0.08)",
                          borderRadius: "8px",
                          color: "#fff",
                          fontSize: "12px",
                        }}
                        cursor={{ fill: "rgba(255,255,255,0.03)" }}
                      />
                      <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={40}>
                        {archetypeBarData.map((_, i) => (
                          <Cell key={i} fill={ARCHETYPE_COLORS[i % ARCHETYPE_COLORS.length]} fillOpacity={0.85} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
            )}
          </div>
        )}

        {/* Connections preview */}
        {stats.analyzedDreams >= 2 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.38 }}
          >
            <Link href="/connections">
              <div className="rounded-2xl p-5 cursor-pointer group transition-all hover:border-primary/30 flex items-center gap-4" style={{
                background: "linear-gradient(135deg, rgba(6,182,212,0.08), rgba(139,92,246,0.05))",
                border: "1px solid rgba(6,182,212,0.2)",
              }} data-testid="dashboard-connections-link">
                <div className="h-12 w-12 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center flex-shrink-0">
                  <Network className="h-5 w-5 text-cyan-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-serif text-lg font-medium text-foreground group-hover:text-cyan-300 transition-colors">Dream Connections</h3>
                  <p className="text-xs text-muted-foreground">Visualize the web of shared symbols and archetypes across your dreams.</p>
                </div>
                <ArrowRight className="h-4 w-4 text-cyan-400/50 group-hover:text-cyan-400 group-hover:translate-x-1 transition-all" />
              </div>
            </Link>
          </motion.div>
        )}

        {/* Recent Dreams */}
        {stats.recentDreams.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-serif text-xl font-medium">Recent Dreams</h2>
              <Link href="/journal">
                <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground gap-1">
                  View all <ArrowRight className="h-3 w-3" />
                </Button>
              </Link>
            </div>
            <div className="space-y-3">
              {stats.recentDreams.map((dream, i) => (
                <motion.div
                  key={dream.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: 0.45 + i * 0.05 }}
                >
                  <Link href={`/journal/${dream.id}`}>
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
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </Layout>
  );
}
