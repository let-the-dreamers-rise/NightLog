import { Layout } from "@/components/layout";
import { useListDreams } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Moon, Sparkles, Eye, Calendar } from "lucide-react";
import { format, parseISO } from "date-fns";
import { useMemo, useRef, useState, useEffect } from "react";

const moodColors: Record<string, string> = {
  happy: "#fbbf24",
  peaceful: "#34d399",
  anxious: "#fb923c",
  terrified: "#ef4444",
  sad: "#60a5fa",
  neutral: "#9ca3af",
};

export default function Timeline() {
  const { data, isLoading } = useListDreams({ limit: 100 });
  const [activeMonth, setActiveMonth] = useState<string | null>(null);
  const monthRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const months = useMemo(() => {
    if (!data?.dreams) return [] as { key: string; label: string; dreams: typeof data.dreams }[];
    const groups: Record<string, typeof data.dreams> = {};
    for (const d of data.dreams) {
      const key = format(parseISO(d.dreamedAt), "yyyy-MM");
      if (!groups[key]) groups[key] = [];
      groups[key].push(d);
    }
    return Object.keys(groups)
      .sort()
      .reverse()
      .map((key) => ({ key, label: format(parseISO(`${key}-01`), "MMMM yyyy"), dreams: groups[key] }));
  }, [data]);

  useEffect(() => {
    if (months.length > 0 && !activeMonth) setActiveMonth(months[0].key);
  }, [months, activeMonth]);

  function jumpTo(key: string) {
    monthRefs.current[key]?.scrollIntoView({ behavior: "smooth", block: "start" });
    setActiveMonth(key);
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <p className="text-xs uppercase tracking-[0.15em] text-muted-foreground/60 font-medium mb-1">Long-term patterns</p>
          <h1 className="text-3xl font-serif font-medium tracking-tight text-foreground">Time Machine</h1>
          <p className="text-sm text-muted-foreground mt-1">Scroll through your dream history. Mood color bands show emotional flow.</p>
        </div>

        {isLoading ? (
          <div className="space-y-4">{[1, 2, 3, 4].map((i) => <div key={i} className="h-20 bg-card/30 rounded-2xl animate-pulse" />)}</div>
        ) : months.length === 0 ? (
          <div className="text-center py-20">
            <Moon className="h-12 w-12 text-primary/40 mx-auto mb-4" />
            <p className="text-muted-foreground">Record dreams to see them on the timeline.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-[160px_1fr] gap-6">
            {/* Month rail */}
            <aside className="hidden md:block sticky top-4 self-start">
              <div className="space-y-1 py-2">
                {months.map((m) => (
                  <button
                    key={m.key}
                    onClick={() => jumpTo(m.key)}
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-xs transition-all ${
                      activeMonth === m.key
                        ? "bg-primary/15 text-primary border border-primary/30"
                        : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                    }`}
                    data-testid={`timeline-month-${m.key}`}
                  >
                    <div className="flex items-center gap-2">
                      <Calendar className="h-3 w-3" />
                      {m.label}
                      <span className="ml-auto text-muted-foreground/50">{m.dreams.length}</span>
                    </div>
                  </button>
                ))}
              </div>
            </aside>

            {/* Timeline */}
            <div className="relative pl-6">
              <div className="absolute left-2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary/40 via-primary/20 to-transparent" />

              {months.map((m) => (
                <div
                  key={m.key}
                  ref={(el) => { monthRefs.current[m.key] = el; }}
                  className="mb-10"
                >
                  <div className="-ml-6 mb-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-card/60 border border-white/10 backdrop-blur-md">
                    <span className="h-2 w-2 rounded-full bg-primary" />
                    <span className="font-serif text-sm font-medium">{m.label}</span>
                    <span className="text-xs text-muted-foreground/60">· {m.dreams.length} dream{m.dreams.length !== 1 ? "s" : ""}</span>
                  </div>

                  <div className="space-y-3">
                    {m.dreams.map((d) => {
                      const moodColor = d.mood ? moodColors[d.mood] : "#6b7280";
                      return (
                        <Link key={d.id} href={`/journal/${d.id}`}>
                          <div className="group relative glass-card rounded-2xl p-4 cursor-pointer hover:border-primary/30 transition-all flex items-center gap-4 overflow-hidden">
                            {/* Mood color band on left */}
                            <div
                              className="absolute left-0 top-0 bottom-0 w-1.5"
                              style={{ background: `linear-gradient(to bottom, ${moodColor}, ${moodColor}40)` }}
                            />
                            <div className="absolute left-1.5 top-1/2 -translate-y-1/2 -translate-x-[calc(100%+18px)] h-3 w-3 rounded-full" style={{ background: moodColor, boxShadow: `0 0 12px ${moodColor}` }} />

                            {d.imageUrl ? (
                              <img src={d.imageUrl} alt="" className="h-14 w-14 rounded-xl object-cover flex-shrink-0 ml-2" />
                            ) : (
                              <div className="h-14 w-14 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 ml-2">
                                <Moon className="h-6 w-6 text-primary/40" />
                              </div>
                            )}

                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 text-xs text-muted-foreground/70 mb-1">
                                <span>{format(parseISO(d.dreamedAt), "MMM d")}</span>
                                {d.mood && <span style={{ color: moodColor }}>· {d.mood}</span>}
                                {d.lucid && (
                                  <span className="flex items-center gap-1 text-primary"><Eye className="h-3 w-3" /> lucid</span>
                                )}
                              </div>
                              <h3 className="font-serif font-medium text-foreground group-hover:text-primary transition-colors line-clamp-1">
                                {d.title}
                              </h3>
                              {d.archetypes.length > 0 && (
                                <div className="flex gap-1.5 mt-1.5">
                                  {d.archetypes.slice(0, 2).map((a) => (
                                    <span key={a} className="text-xs text-cyan-400/80">{a}</span>
                                  ))}
                                </div>
                              )}
                            </div>

                            {d.analysisStatus === "complete" && (
                              <Sparkles className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                            )}
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
