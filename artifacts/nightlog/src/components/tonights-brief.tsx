import { useQuery } from "@tanstack/react-query";
import { fetchTonightsBrief, type TonightsBrief } from "@/lib/extras-api";
import { Sparkles, Moon, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export function TonightsBriefCard() {
  const { data, isLoading } = useQuery<TonightsBrief>({
    queryKey: ["tonights-brief"],
    queryFn: fetchTonightsBrief,
    staleTime: 1000 * 60 * 60 * 6,
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="rounded-3xl p-6 md:p-7 relative overflow-hidden"
      style={{
        background: "linear-gradient(135deg, rgba(139,92,246,0.18), rgba(6,182,212,0.08) 60%, rgba(0,0,0,0.4))",
        border: "1px solid rgba(139,92,246,0.25)",
      }}
      data-testid="tonights-brief-card"
    >
      <div className="absolute -top-12 -right-8 w-48 h-48 rounded-full bg-primary/15 blur-3xl pointer-events-none" />

      <div className="flex items-center gap-2 mb-3 relative z-10">
        <div className="h-7 w-7 rounded-lg bg-primary/20 flex items-center justify-center">
          <Moon className="h-3.5 w-3.5 text-primary" />
        </div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Tonight's Brief</h3>
        <span className="ml-auto text-[10px] uppercase tracking-wider text-primary/70 flex items-center gap-1">
          <Sparkles className="h-3 w-3" /> AI prediction
        </span>
      </div>

      {isLoading || !data ? (
        <div className="flex items-center gap-3 py-2 relative z-10">
          <Loader2 className="h-4 w-4 text-primary animate-spin" />
          <p className="text-sm text-muted-foreground italic">Reading your subconscious patterns…</p>
        </div>
      ) : (
        <>
          <p className="font-serif text-lg md:text-xl text-foreground/95 leading-relaxed italic relative z-10" data-testid="brief-text">
            {data.brief}
          </p>
          {(data.topSymbol || data.topArchetype) && (
            <div className="flex flex-wrap gap-2 mt-4 relative z-10">
              {data.topSymbol && (
                <span className="px-2.5 py-1 rounded-full bg-primary/15 border border-primary/30 text-primary text-xs">
                  Symbol · {data.topSymbol}
                </span>
              )}
              {data.topArchetype && (
                <span className="px-2.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-xs">
                  Archetype · {data.topArchetype}
                </span>
              )}
            </div>
          )}
        </>
      )}
    </motion.div>
  );
}
