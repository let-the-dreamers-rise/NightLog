import { useEffect, useRef, useState } from "react";
import { Mic, X, Loader2, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useCreateDream, useAnalyzeDream, getListDreamsQueryKey, getGetDreamStatsQueryKey, customFetch } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useUser } from "@clerk/react";
import { format } from "date-fns";

type Recorder = MediaRecorder & { stream: MediaStream };

export function QuickCapture() {
  const { user, isSignedIn } = useUser();
  const [open, setOpen] = useState(false);
  const [recording, setRecording] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [, setLocation] = useLocation();
  const recorderRef = useRef<Recorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createDream = useCreateDream();
  const analyzeDream = useAnalyzeDream();

  // Global N keyboard shortcut
  useEffect(() => {
    if (!isSignedIn) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key !== "n" && e.key !== "N") return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      e.preventDefault();
      setOpen(true);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isSignedIn]);

  useEffect(() => {
    if (recording) {
      const start = Date.now();
      timerRef.current = window.setInterval(() => setElapsedSec(Math.floor((Date.now() - start) / 1000)), 250);
    } else {
      if (timerRef.current) window.clearInterval(timerRef.current);
      setElapsedSec(0);
    }
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [recording]);

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream) as Recorder;
      recorder.stream = stream;
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.start();
      recorderRef.current = recorder;
      setRecording(true);
    } catch {
      toast({ title: "Mic access denied", description: "Allow microphone access to use Quick Capture.", variant: "destructive" });
    }
  }

  function stopRecording() {
    const rec = recorderRef.current;
    if (!rec) return;
    rec.onstop = async () => {
      const blob = new Blob(chunksRef.current, { type: "audio/webm" });
      rec.stream.getTracks().forEach((t) => t.stop());
      setRecording(false);
      await processAudio(blob);
    };
    rec.stop();
  }

  async function processAudio(blob: Blob) {
    if (blob.size < 500) {
      toast({ title: "Recording too short", description: "Try recording for a few seconds.", variant: "destructive" });
      return;
    }
    setProcessing(true);
    try {
      const fd = new FormData();
      fd.append("file", blob, "capture.webm");
      const transcribed = await customFetch<{ text: string }>("/api/transcribe", { method: "POST", body: fd });
      const text = transcribed.text?.trim();
      if (!text) {
        toast({ title: "Couldn't catch that", description: "Recording was too quiet. Try again.", variant: "destructive" });
        setProcessing(false);
        return;
      }

      const title = text.split(/[.!?]/)[0].trim().slice(0, 60) || "Quick Capture";
      const dream = await createDream.mutateAsync({
        data: {
          title,
          content: text,
          dreamedAt: format(new Date(), "yyyy-MM-dd"),
          lucid: false,
        },
      });

      setOpen(false);
      setProcessing(false);
      toast({ title: "Dream captured", description: "Analyzing in the background…" });

      // Background analyze
      analyzeDream.mutate(
        { id: dream.id },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListDreamsQueryKey() });
            queryClient.invalidateQueries({ queryKey: getGetDreamStatsQueryKey() });
            toast({
              title: "Analysis complete",
              description: (
                <span>
                  "{title}" is ready. <button className="underline text-primary" onClick={() => setLocation(`/journal/${dream.id}`)}>View dream</button>
                </span>
              ) as unknown as string,
            });
          },
        },
      );
    } catch {
      toast({ title: "Capture failed", description: "Something went wrong. Try again.", variant: "destructive" });
      setProcessing(false);
    }
  }

  function close() {
    if (recording) {
      const rec = recorderRef.current;
      if (rec) {
        rec.onstop = () => {
          rec.stream.getTracks().forEach((t) => t.stop());
        };
        rec.stop();
      }
      setRecording(false);
    }
    setOpen(false);
  }

  if (!isSignedIn || !user) return null;

  return (
    <>
      {/* Floating button */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        title="Quick Capture (N)"
        className="fixed bottom-5 right-5 z-40 h-14 w-14 rounded-full flex items-center justify-center shadow-2xl shadow-primary/40 transition-all hover:scale-110 group"
        style={{
          background: "linear-gradient(135deg, hsl(260 85% 65%), hsl(260 85% 50%))",
          border: "1px solid rgba(255,255,255,0.15)",
        }}
        data-testid="quick-capture-fab"
      >
        <Mic className="h-6 w-6 text-white" />
        <span className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded-full bg-black/60 text-[10px] text-white/70 font-mono opacity-0 group-hover:opacity-100 transition-opacity">N</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-200" onClick={close}>
          <div
            className="relative w-full max-w-md rounded-3xl p-8 text-center"
            style={{ background: "rgba(14,13,28,0.95)", border: "1px solid rgba(255,255,255,0.1)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <button onClick={close} className="absolute top-4 right-4 h-8 w-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-muted-foreground hover:text-foreground">
              <X className="h-4 w-4" />
            </button>

            <h2 className="font-serif text-2xl font-medium text-foreground mb-1">Quick Capture</h2>
            <p className="text-sm text-muted-foreground mb-8">Speak your dream — it'll be transcribed and analyzed.</p>

            {processing ? (
              <div className="py-8 flex flex-col items-center gap-4">
                <Loader2 className="h-12 w-12 text-primary animate-spin" />
                <p className="text-sm text-muted-foreground">Transcribing & saving…</p>
              </div>
            ) : !recording ? (
              <button
                onClick={startRecording}
                className="mx-auto h-24 w-24 rounded-full flex items-center justify-center transition-all hover:scale-105"
                style={{
                  background: "linear-gradient(135deg, hsl(260 85% 65%), hsl(260 85% 50%))",
                  boxShadow: "0 0 60px rgba(139,92,246,0.4)",
                }}
                data-testid="quick-capture-start"
              >
                <Mic className="h-10 w-10 text-white" />
              </button>
            ) : (
              <div className="flex flex-col items-center gap-4">
                <button
                  onClick={stopRecording}
                  className="mx-auto h-24 w-24 rounded-full flex items-center justify-center bg-red-500/30 border-2 border-red-500/60 animate-pulse"
                  data-testid="quick-capture-stop"
                >
                  <div className="h-10 w-10 rounded-md bg-red-500" />
                </button>
                <div className="font-mono text-2xl text-foreground tabular-nums">
                  {String(Math.floor(elapsedSec / 60)).padStart(2, "0")}:{String(elapsedSec % 60).padStart(2, "0")}
                </div>
                <p className="text-xs text-red-400">Recording — tap to stop</p>
              </div>
            )}

            {!recording && !processing && (
              <p className="text-xs text-muted-foreground/60 mt-6 flex items-center justify-center gap-1.5">
                <Sparkles className="h-3 w-3" /> Press <kbd className="px-1.5 py-0.5 rounded bg-white/10 border border-white/10 font-mono text-[10px]">N</kbd> from anywhere to open
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
