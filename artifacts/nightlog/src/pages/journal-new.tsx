import { Layout } from "@/components/layout";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateDream } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Switch } from "@/components/ui/switch";
import { Loader2, Mic, MicOff, Sparkles, Moon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useRef, useState, useEffect } from "react";

const formSchema = z.object({
  title: z.string().min(1, "Title is required"),
  content: z.string().min(5, "Write a bit more about your dream"),
  dreamedAt: z.string(),
  mood: z.string().optional(),
  lucid: z.boolean().default(false),
});

const MOODS = [
  { value: "peaceful", label: "Peaceful", emoji: "🌊" },
  { value: "happy", label: "Happy", emoji: "☀️" },
  { value: "anxious", label: "Anxious", emoji: "💨" },
  { value: "sad", label: "Sad", emoji: "🌧️" },
  { value: "terrified", label: "Terrified", emoji: "⚡" },
  { value: "neutral", label: "Neutral", emoji: "🌙" },
];

type SpeechRecognitionType = typeof window extends { SpeechRecognition: infer T } ? T : typeof window extends { webkitSpeechRecognition: infer T } ? T : never;

function VoiceRecorder({ onTranscript }: { onTranscript: (text: string) => void }) {
  const [recording, setRecording] = useState(false);
  const [supported, setSupported] = useState(true);
  const [dots, setDots] = useState(0);
  const recognitionRef = useRef<InstanceType<SpeechRecognitionType> | null>(null);
  const finalTranscriptRef = useRef("");
  const { toast } = useToast();

  useEffect(() => {
    const SR = (window as Window & { SpeechRecognition?: new () => InstanceType<SpeechRecognitionType>; webkitSpeechRecognition?: new () => InstanceType<SpeechRecognitionType> }).SpeechRecognition || (window as Window & { webkitSpeechRecognition?: new () => InstanceType<SpeechRecognitionType> }).webkitSpeechRecognition;
    if (!SR) setSupported(false);
  }, []);

  useEffect(() => {
    if (!recording) return;
    const id = setInterval(() => setDots(d => (d + 1) % 4), 400);
    return () => clearInterval(id);
  }, [recording]);

  function startRecording() {
    const SR = (window as Window & { SpeechRecognition?: new () => InstanceType<SpeechRecognitionType>; webkitSpeechRecognition?: new () => InstanceType<SpeechRecognitionType> }).SpeechRecognition || (window as Window & { webkitSpeechRecognition?: new () => InstanceType<SpeechRecognitionType> }).webkitSpeechRecognition;
    if (!SR) return;

    const recognition = new SR() as InstanceType<SpeechRecognitionType> & {
      lang: string; continuous: boolean; interimResults: boolean;
      start(): void; stop(): void;
      onresult: ((e: { results: SpeechRecognitionResultList }) => void) | null;
      onerror: ((e: { error: string }) => void) | null;
      onend: (() => void) | null;
    };
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = false;
    finalTranscriptRef.current = "";

    recognition.onresult = (e: { results: SpeechRecognitionResultList }) => {
      let text = "";
      for (let i = 0; i < e.results.length; i++) {
        if (e.results[i].isFinal) text += e.results[i][0].transcript + " ";
      }
      finalTranscriptRef.current = text;
    };

    recognition.onerror = (e: { error: string }) => {
      if (e.error !== "no-speech") {
        toast({ title: "Mic error", description: "Could not access microphone.", variant: "destructive" });
      }
      stopRecording();
    };

    recognition.onend = () => {
      setRecording(false);
      const text = finalTranscriptRef.current.trim();
      if (text) {
        onTranscript(text);
        toast({ title: "Voice captured", description: "Your dream has been transcribed." });
      }
    };

    recognition.start();
    recognitionRef.current = recognition as InstanceType<SpeechRecognitionType>;
    setRecording(true);
  }

  function stopRecording() {
    recognitionRef.current?.stop();
    setRecording(false);
  }

  if (!supported) return null;

  if (recording) {
    return (
      <button
        type="button"
        onClick={stopRecording}
        className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium transition-all"
        style={{
          backgroundColor: "rgba(239,68,68,0.15)",
          border: "1px solid rgba(239,68,68,0.4)",
          color: "#ef4444",
        }}
      >
        <MicOff className="h-3.5 w-3.5 animate-pulse" />
        <span>Listening{".".repeat(dots)}</span>
        <span className="flex gap-0.5 items-end h-3">
          {[0.4, 0.7, 1.0, 0.7, 0.4].map((h, i) => (
            <span
              key={i}
              className="w-0.5 bg-red-400 rounded-full animate-pulse"
              style={{ height: `${h * 100}%`, animationDelay: `${i * 120}ms` }}
            />
          ))}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={startRecording}
      className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-muted-foreground hover:text-foreground hover:border-white/20 hover:bg-white/8 text-xs font-medium transition-all"
    >
      <Mic className="h-3.5 w-3.5" />
      Voice
    </button>
  );
}

export default function JournalNew() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      content: "",
      dreamedAt: format(new Date(), "yyyy-MM-dd"),
      mood: "",
      lucid: false,
    },
  });

  const createDream = useCreateDream();
  const [selectedMood, setSelectedMood] = useState<string | null>(null);

  const handleTranscript = (text: string) => {
    const current = form.getValues("content");
    form.setValue("content", current ? current + " " + text : text, { shouldValidate: true });
  };

  function onSubmit(values: z.infer<typeof formSchema>) {
    createDream.mutate(
      { data: { ...values, mood: selectedMood ?? values.mood ?? undefined } },
      {
        onSuccess: (dream) => {
          toast({ title: "Dream recorded", description: "AI analysis will begin shortly." });
          setLocation(`/journal/${dream.id}`);
        },
        onError: () => {
          toast({ title: "Failed to record dream", variant: "destructive" });
        }
      }
    );
  }

  const content = form.watch("content");

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.15em] text-muted-foreground/60 font-medium mb-1">Dream Capture</p>
          <h1 className="text-3xl font-serif font-medium tracking-tight text-foreground">Record a Dream</h1>
          <p className="text-sm text-muted-foreground mt-1">Capture every detail while it's still fresh</p>
        </div>

        <div
          className="rounded-3xl border border-white/6 overflow-hidden"
          style={{ background: "rgba(14, 13, 28, 0.7)", backdropFilter: "blur(24px)" }}
        >
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="p-6 md:p-8 space-y-6">

              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground/70 font-semibold">Dream Title</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Give this dream a name..."
                        className="h-12 bg-white/3 border-white/8 rounded-xl text-base placeholder:text-muted-foreground/30 focus:border-primary/30 transition-colors"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between mb-2">
                      <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground/70 font-semibold mb-0">Describe the Dream</FormLabel>
                      <VoiceRecorder onTranscript={handleTranscript} />
                    </div>
                    <FormControl>
                      <Textarea
                        placeholder="I was walking through a flooded city, but the water was warm and glowing... there was a tower in the distance made of mirrors..."
                        className="min-h-[180px] resize-y bg-white/3 border-white/8 rounded-xl text-sm placeholder:text-muted-foreground/25 focus:border-primary/30 transition-colors leading-relaxed"
                        {...field}
                      />
                    </FormControl>
                    <div className="flex items-center justify-between mt-1">
                      <FormMessage />
                      <span className="text-xs text-muted-foreground/40 ml-auto">{content.length}/5000</span>
                    </div>
                  </FormItem>
                )}
              />

              {/* Mood */}
              <div className="space-y-3">
                <label className="text-xs uppercase tracking-widest text-muted-foreground/70 font-semibold block">
                  Dream Mood
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {MOODS.map((m) => (
                    <button
                      key={m.value}
                      type="button"
                      onClick={() => setSelectedMood(selectedMood === m.value ? null : m.value)}
                      className={`flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl border text-xs font-medium transition-all ${
                        selectedMood === m.value
                          ? "bg-primary/15 border-primary/40 text-primary"
                          : "bg-white/3 border-white/8 text-muted-foreground hover:border-white/15 hover:bg-white/5"
                      }`}
                    >
                      <span className="text-lg">{m.emoji}</span>
                      <span>{m.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="dreamedAt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground/70 font-semibold">Date</FormLabel>
                      <FormControl>
                        <Input
                          type="date"
                          className="h-11 bg-white/3 border-white/8 rounded-xl focus:border-primary/30"
                          {...field}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="lucid"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground/70 font-semibold mb-2">Lucid Dream</FormLabel>
                      <div className="flex items-center justify-between flex-1 bg-white/3 border border-white/8 rounded-xl px-4 py-3">
                        <div>
                          <p className="text-sm font-medium text-foreground">Aware I was dreaming</p>
                          <p className="text-xs text-muted-foreground mt-0.5">You had control</p>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </div>
                    </FormItem>
                  )}
                />
              </div>

              {/* AI notice */}
              <div className="flex items-start gap-3 px-4 py-3.5 rounded-xl bg-primary/5 border border-primary/15">
                <Sparkles className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                <p className="text-xs text-muted-foreground leading-relaxed">
                  After saving, Claude will analyze your dream for Jungian symbols, archetypes, and emotional patterns.
                  GPT-Image-1 will generate unique artwork for your dream.
                </p>
              </div>

              <Button
                type="submit"
                className="w-full h-12 text-base bg-primary text-white hover:bg-primary/90 rounded-xl shadow-lg shadow-primary/20 font-medium gap-2"
                disabled={createDream.isPending}
              >
                {createDream.isPending ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Saving dream...</>
                ) : (
                  <><Moon className="h-4 w-4" /> Save & Analyze Dream</>
                )}
              </Button>

            </form>
          </Form>
        </div>
      </div>
    </Layout>
  );
}
