import { useEffect, useRef, useState } from "react";
import { useParams, useLocation } from "wouter";
import { useGetDream, getGetDreamQueryKey } from "@workspace/api-client-react";
import { Loader2, Pause, Play, Volume2, VolumeX, X, Sparkles } from "lucide-react";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function useAmbientAudio(playing: boolean, muted: boolean) {
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const nodesRef = useRef<{ stop: () => void } | null>(null);

  useEffect(() => {
    if (!playing) return;
    const AudioCtor = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return;
    const ctx = new AudioCtor();
    ctxRef.current = ctx;
    const master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.18;
    master.connect(ctx.destination);
    masterRef.current = master;

    // Drone of detuned sine waves for ethereal pad
    const baseFreqs = [110, 138.6, 164.8, 220];
    const oscs: OscillatorNode[] = [];
    const lfos: OscillatorNode[] = [];
    baseFreqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = i === 0 ? "sine" : "triangle";
      osc.frequency.value = f;
      const g = ctx.createGain();
      g.gain.value = 0.15 / baseFreqs.length;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.05 + i * 0.03;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.06;
      lfo.connect(lfoGain);
      lfoGain.connect(g.gain);
      osc.connect(g);
      g.connect(master);
      osc.start();
      lfo.start();
      oscs.push(osc);
      lfos.push(lfo);
    });

    nodesRef.current = {
      stop: () => {
        oscs.forEach((o) => { try { o.stop(); } catch (_e) { /* noop */ } });
        lfos.forEach((o) => { try { o.stop(); } catch (_e) { /* noop */ } });
        ctx.close().catch(() => {});
      },
    };

    return () => {
      nodesRef.current?.stop();
      nodesRef.current = null;
      ctxRef.current = null;
      masterRef.current = null;
    };
  }, [playing]);

  useEffect(() => {
    const ctx = ctxRef.current;
    const master = masterRef.current;
    if (!ctx || !master) return;
    master.gain.setTargetAtTime(muted ? 0 : 0.18, ctx.currentTime, 0.05);
  }, [muted]);

  return null;
}

export default function Cinema() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { data: dream, isLoading } = useGetDream(id!, { query: { enabled: !!id, queryKey: getGetDreamQueryKey(id!) } });
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [visibleChars, setVisibleChars] = useState(0);
  const [mountedAudio, setMountedAudio] = useState(false);

  useAmbientAudio(mountedAudio && playing, muted);

  const fullText = dream?.content ?? "";
  const totalDuration = Math.max(20000, fullText.length * 60);

  useEffect(() => {
    if (!dream) return;
    setMountedAudio(true);
  }, [dream]);

  useEffect(() => {
    if (!playing || !dream) return;
    const start = Date.now() - progress * totalDuration;
    let raf: number;
    const tick = () => {
      const t = Math.min(1, (Date.now() - start) / totalDuration);
      setProgress(t);
      setVisibleChars(Math.floor(t * fullText.length));
      if (t < 1 && playing) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, dream, totalDuration, fullText.length]);

  function exit() {
    setMountedAudio(false);
    setLocation(`/journal/${id}`);
  }

  if (isLoading || !dream) {
    return (
      <div className="fixed inset-0 bg-black flex items-center justify-center">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
      </div>
    );
  }

  const symbols = dream.symbols.slice(0, 6);
  const archetypes = dream.archetypes.slice(0, 3);
  const overlayTags = [...symbols.map((s) => ({ kind: "symbol" as const, label: s })), ...archetypes.map((a) => ({ kind: "archetype" as const, label: a }))];

  return (
    <div className="fixed inset-0 z-50 bg-black overflow-hidden text-white" data-testid="cinema-mode">
      {/* Ken Burns image */}
      {dream.imageUrl ? (
        <img
          src={dream.imageUrl}
          alt={dream.title}
          className="absolute inset-0 w-full h-full object-cover"
          style={{
            animation: "kenburns 40s ease-in-out infinite alternate",
            filter: "brightness(0.55) saturate(1.15)",
          }}
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-purple-950 via-indigo-950 to-black" />
      )}

      {/* Vignette */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: "radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.85) 100%)",
      }} />

      {/* Floating tags */}
      <div className="absolute inset-0 pointer-events-none">
        {overlayTags.map((tag, i) => {
          const delay = (i * totalDuration) / overlayTags.length / 1000;
          const visible = progress * overlayTags.length > i;
          const top = 15 + ((i * 47) % 70);
          const left = 8 + ((i * 73) % 80);
          return (
            <div
              key={tag.label}
              className="absolute transition-all duration-1000"
              style={{
                top: `${top}%`,
                left: `${left}%`,
                opacity: visible ? 0.85 : 0,
                transform: visible ? "translateY(0) scale(1)" : "translateY(20px) scale(0.8)",
                animation: visible ? `float-slow ${6 + (i % 4)}s ease-in-out ${delay}s infinite alternate` : undefined,
              }}
            >
              <div
                className="px-4 py-2 rounded-full text-sm font-medium backdrop-blur-md whitespace-nowrap"
                style={{
                  background: tag.kind === "symbol" ? "rgba(139,92,246,0.25)" : "rgba(6,182,212,0.25)",
                  border: `1px solid ${tag.kind === "symbol" ? "rgba(139,92,246,0.5)" : "rgba(6,182,212,0.5)"}`,
                  boxShadow: `0 0 30px ${tag.kind === "symbol" ? "rgba(139,92,246,0.3)" : "rgba(6,182,212,0.3)"}`,
                }}
              >
                {tag.label}
              </div>
            </div>
          );
        })}
      </div>

      {/* Title (top) */}
      <div className="absolute top-0 inset-x-0 p-8 flex items-start justify-between z-10">
        <div className="max-w-2xl">
          <p className="text-xs uppercase tracking-[0.3em] text-white/50 mb-2 flex items-center gap-2">
            <Sparkles className="h-3 w-3" /> Dream Cinema
          </p>
          <h1 className="font-serif text-3xl md:text-5xl font-medium tracking-tight" style={{ textShadow: "0 4px 24px rgba(0,0,0,0.8)" }}>
            {dream.title}
          </h1>
        </div>
        <button onClick={exit} className="h-10 w-10 rounded-full bg-black/40 backdrop-blur-md hover:bg-black/60 flex items-center justify-center text-white/80 hover:text-white" data-testid="cinema-exit">
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Narration */}
      <div className="absolute bottom-32 inset-x-0 px-8 md:px-16 z-10">
        <div className="max-w-3xl mx-auto">
          <p
            className="font-serif text-xl md:text-2xl leading-relaxed text-white/95"
            style={{ textShadow: "0 2px 12px rgba(0,0,0,0.9)" }}
            data-testid="cinema-narration"
          >
            {fullText.slice(0, visibleChars)}
            <span className="inline-block w-1 h-6 bg-white/60 ml-0.5 animate-pulse align-middle" />
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="absolute bottom-0 inset-x-0 p-6 z-10 flex flex-col gap-3">
        <div className="h-1 w-full bg-white/15 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-primary to-accent transition-[width] ease-linear duration-200"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => setPlaying((p) => !p)}
            className="h-12 w-12 rounded-full bg-white/15 backdrop-blur-md hover:bg-white/25 flex items-center justify-center"
            data-testid="cinema-playpause"
          >
            {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
          </button>
          <button
            onClick={() => setMuted((m) => !m)}
            className="h-10 w-10 rounded-full bg-white/10 backdrop-blur-md hover:bg-white/20 flex items-center justify-center"
            data-testid="cinema-mute"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <style>{`
        @keyframes kenburns {
          0% { transform: scale(1.1) translate(0, 0); }
          50% { transform: scale(1.25) translate(-3%, -2%); }
          100% { transform: scale(1.15) translate(2%, 1%); }
        }
      `}</style>
    </div>
  );
}
