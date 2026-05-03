import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchWakeUp, type WakeUpDream } from "@/lib/extras-api";
import { Link } from "wouter";
import { Sparkles, Sun, X, ArrowRight } from "lucide-react";
import { useUser } from "@clerk/react";

const STORAGE_KEY = "nightlog-last-wakeup";

function todayKey(): string {
  return new Date().toISOString().split("T")[0];
}

export function WakeUpReplay() {
  const { isSignedIn } = useUser();
  const [open, setOpen] = useState(false);
  const today = todayKey();

  const { data } = useQuery<{ dream: WakeUpDream | null }>({
    queryKey: ["wake-up"],
    queryFn: fetchWakeUp,
    enabled: !!isSignedIn,
    staleTime: 1000 * 60 * 60,
  });

  useEffect(() => {
    if (!isSignedIn) return;
    if (!data?.dream) return;
    let last: string | null = null;
    try { last = localStorage.getItem(STORAGE_KEY); } catch (_e) { /* noop */ }
    if (last === today) return;
    // open after a beat
    const t = window.setTimeout(() => setOpen(true), 800);
    return () => window.clearTimeout(t);
  }, [data, isSignedIn, today]);

  function close() {
    setOpen(false);
    try { localStorage.setItem(STORAGE_KEY, today); } catch (_e) { /* noop */ }
  }

  if (!open || !data?.dream) return null;
  const d = data.dream;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300" onClick={close}>
      <div
        className="relative w-full max-w-md rounded-3xl overflow-hidden animate-in zoom-in-95 duration-500"
        style={{ background: "rgba(14,13,28,0.97)", border: "1px solid rgba(255,255,255,0.1)" }}
        onClick={(e) => e.stopPropagation()}
        data-testid="wakeup-modal"
      >
        <button onClick={close} className="absolute top-3 right-3 z-10 h-8 w-8 rounded-full bg-black/40 hover:bg-black/60 flex items-center justify-center text-white/70 hover:text-white">
          <X className="h-4 w-4" />
        </button>

        {d.imageUrl ? (
          <div className="h-56 relative overflow-hidden">
            <img src={d.imageUrl} alt={d.title} className="w-full h-full object-cover" style={{ animation: "kenburns 14s ease-in-out infinite alternate" }} />
            <div className="absolute inset-0 bg-gradient-to-t from-[rgba(14,13,28,0.97)] via-transparent to-transparent" />
            <div className="absolute top-4 left-4 px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-md text-xs text-white/80 flex items-center gap-1.5">
              <Sun className="h-3 w-3 text-amber-300" /> Wake-up Replay
            </div>
          </div>
        ) : (
          <div className="h-32 bg-gradient-to-br from-amber-500/20 via-primary/15 to-purple-900/20 flex items-center justify-center">
            <Sun className="h-12 w-12 text-amber-300/60" />
          </div>
        )}

        <div className="p-6">
          <p className="text-xs uppercase tracking-[0.2em] text-amber-300/80 mb-2">Good morning</p>
          <h2 className="font-serif text-2xl font-medium text-foreground leading-tight mb-3" data-testid="wakeup-title">{d.title}</h2>

          <div className="flex flex-wrap gap-2 mb-5">
            {d.topSymbol && (
              <span className="px-2.5 py-1 rounded-full bg-primary/15 border border-primary/30 text-primary text-xs">{d.topSymbol}</span>
            )}
            {d.topArchetype && (
              <span className="px-2.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-xs">{d.topArchetype}</span>
            )}
            {d.topEmotion && (
              <span className="px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs">{d.topEmotion}</span>
            )}
          </div>

          <p className="text-sm text-muted-foreground mb-5 leading-relaxed">
            Your subconscious left this for you. {d.analysisStatus === "complete" ? "Open it for the full interpretation." : "Run analysis to unlock its meaning."}
          </p>

          <div className="flex gap-2">
            <button onClick={close} className="flex-1 h-10 rounded-xl bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-foreground text-sm transition-colors">
              Later
            </button>
            <Link href={`/journal/${d.id}`} className="flex-1">
              <button onClick={close} className="w-full h-10 rounded-xl bg-primary text-white hover:bg-primary/90 text-sm font-medium flex items-center justify-center gap-1.5 transition-colors">
                <Sparkles className="h-3.5 w-3.5" /> Revisit
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </Link>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes kenburns {
          0% { transform: scale(1.05) translate(0, 0); }
          100% { transform: scale(1.18) translate(-2%, -1%); }
        }
      `}</style>
    </div>
  );
}
