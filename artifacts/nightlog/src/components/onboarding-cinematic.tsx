import { useEffect, useState } from "react";
import { Moon, Sparkles, Brain, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

const SCENES = [
  { icon: Moon, headline: "Every night, you visit another world.", sub: "Most of it slips away by morning.", color: "from-indigo-900/60 to-black" },
  { icon: Sparkles, headline: "Capture it before it fades.", sub: "Voice or text. Even half-remembered.", color: "from-purple-900/60 to-black" },
  { icon: Brain, headline: "AI reads the symbols.", sub: "Jungian archetypes, recurring motifs, hidden emotions.", color: "from-violet-900/60 to-indigo-950" },
  { icon: Eye, headline: "See the patterns in your subconscious.", sub: "Your dream DNA, visualized.", color: "from-cyan-900/40 to-purple-950" },
];

const STORAGE_KEY = "nightlog-onboarded";
const SCENE_DURATION = 5500;

export function OnboardingCinematic() {
  const [visible, setVisible] = useState(false);
  const [scene, setScene] = useState(0);

  useEffect(() => {
    let seen: string | null = null;
    try { seen = localStorage.getItem(STORAGE_KEY); } catch (_e) { /* noop */ }
    if (!seen) {
      const t = window.setTimeout(() => setVisible(true), 200);
      return () => window.clearTimeout(t);
    }
  }, []);

  useEffect(() => {
    if (!visible) return;
    if (scene >= SCENES.length - 1) {
      const t = window.setTimeout(() => skip(), SCENE_DURATION);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => setScene((s) => s + 1), SCENE_DURATION);
    return () => window.clearTimeout(t);
  }, [scene, visible]);

  function skip() {
    setVisible(false);
    try { localStorage.setItem(STORAGE_KEY, "1"); } catch (_e) { /* noop */ }
  }

  if (!visible) return null;

  const current = SCENES[scene];
  const Icon = current.icon;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black overflow-hidden" data-testid="onboarding-cinematic">
      <div className={`absolute inset-0 bg-gradient-to-br ${current.color} transition-all duration-1000`} />

      {/* Star field */}
      <div className="absolute inset-0 pointer-events-none">
        {Array.from({ length: 80 }).map((_, i) => {
          const top = (i * 13.7) % 100;
          const left = (i * 27.3) % 100;
          const size = 1 + (i % 3) * 0.5;
          const delay = (i % 7) * 0.4;
          return (
            <div
              key={i}
              className="absolute rounded-full bg-white"
              style={{ top: `${top}%`, left: `${left}%`, width: size, height: size, opacity: 0.3 + (i % 5) * 0.1, animation: `twinkle 2.5s ease-in-out ${delay}s infinite alternate` }}
            />
          );
        })}
      </div>

      {/* Animated orbs */}
      <div className="absolute top-[20%] left-[15%] w-64 h-64 rounded-full bg-primary/20 blur-3xl animate-pulse" />
      <div className="absolute bottom-[15%] right-[10%] w-80 h-80 rounded-full bg-accent/15 blur-3xl animate-pulse" style={{ animationDelay: "1.5s" }} />

      <button onClick={skip} className="absolute top-6 right-6 z-10 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md text-xs text-white/70 hover:text-white hover:bg-white/15 transition-all" data-testid="onboarding-skip">
        Skip intro →
      </button>

      <div className="relative z-10 text-center px-8 max-w-2xl">
        <AnimatePresence mode="wait">
          <motion.div
            key={scene}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <div className="mx-auto mb-8 h-20 w-20 rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center" style={{ boxShadow: "0 0 60px rgba(139,92,246,0.4)" }}>
              <Icon className="h-10 w-10 text-white" />
            </div>
            <h1 className="font-serif text-4xl md:text-6xl font-medium text-white leading-tight mb-4 text-balance" style={{ textShadow: "0 4px 30px rgba(0,0,0,0.6)" }}>
              {current.headline}
            </h1>
            <p className="text-lg md:text-xl text-white/70" style={{ textShadow: "0 2px 12px rgba(0,0,0,0.7)" }}>
              {current.sub}
            </p>
          </motion.div>
        </AnimatePresence>

        {scene === SCENES.length - 1 && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.6 }} className="mt-10">
            <Button onClick={skip} size="lg" className="bg-white text-black hover:bg-white/90 rounded-full px-10 h-12 text-base font-medium" data-testid="onboarding-enter">
              Enter NightLog
            </Button>
          </motion.div>
        )}
      </div>

      {/* Progress dots */}
      <div className="absolute bottom-6 inset-x-0 flex justify-center gap-2">
        {SCENES.map((_, i) => (
          <span
            key={i}
            className={`h-1 rounded-full transition-all duration-500 ${i === scene ? "bg-white w-10" : i < scene ? "bg-white/50 w-6" : "bg-white/20 w-6"}`}
          />
        ))}
      </div>

      <style>{`
        @keyframes twinkle {
          0%, 100% { opacity: 0.2; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.2); }
        }
      `}</style>
    </div>
  );
}
