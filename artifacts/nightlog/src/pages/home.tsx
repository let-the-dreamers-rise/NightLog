import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import {
  ArrowRight, Moon, Sparkles, Activity, Brain, Eye, Zap,
  Star, BookOpen, TrendingUp, Share2, ChevronRight
} from "lucide-react";
import { useEffect, useRef } from "react";
import { OnboardingCinematic } from "@/components/onboarding-cinematic";

function StarField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const stars: { x: number; y: number; r: number; alpha: number; speed: number; phase: number }[] = [];
    for (let i = 0; i < 180; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.5 + 0.2,
        alpha: Math.random() * 0.7 + 0.1,
        speed: Math.random() * 0.003 + 0.001,
        phase: Math.random() * Math.PI * 2,
      });
    }

    let frame = 0;
    let raf: number;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      frame++;
      stars.forEach((s) => {
        const a = s.alpha * (0.5 + 0.5 * Math.sin(frame * s.speed + s.phase));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(180, 160, 255, ${a})`;
        ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ opacity: 0.8 }}
    />
  );
}

function FeatureCard({
  icon: Icon,
  title,
  description,
  accent = false,
  delay = 0,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  accent?: boolean;
  delay?: number;
}) {
  return (
    <div
      className="glass-card card-shimmer card-hover rounded-3xl p-8 relative group"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div
        className={`h-14 w-14 rounded-2xl flex items-center justify-center mb-6 ${
          accent
            ? "bg-accent/15 border border-accent/20"
            : "bg-primary/15 border border-primary/20"
        }`}
      >
        <Icon className={`h-7 w-7 ${accent ? "text-accent" : "text-primary"}`} />
      </div>
      <h3 className="font-serif text-xl font-medium mb-3 text-foreground group-hover:text-primary transition-colors">
        {title}
      </h3>
      <p className="text-muted-foreground leading-relaxed text-sm">{description}</p>
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
    </div>
  );
}

const steps = [
  {
    n: "01",
    title: "Record your dream",
    desc: "Each morning, open NightLog and describe what you dreamed. Voice, text, or quick mood tags — however you remember.",
    icon: BookOpen,
  },
  {
    n: "02",
    title: "AI extracts the meaning",
    desc: "Claude analyzes your dream for Jungian archetypes, symbols, and emotional signatures hidden in your narrative.",
    icon: Brain,
  },
  {
    n: "03",
    title: "Unique artwork is generated",
    desc: "Every dream becomes a one-of-a-kind AI painting — a visual artifact of your subconscious world.",
    icon: Eye,
  },
  {
    n: "04",
    title: "Weekly Mind Reports",
    desc: "Each week, discover the patterns across your dreams: your dominant emotions, recurring symbols, and evolving archetypes.",
    icon: TrendingUp,
  },
];

const dreamPreviews = [
  {
    title: "The Glass Tower",
    date: "Last night",
    emotion: "Awe",
    archetype: "The Hero",
    symbols: ["Tower", "Light", "Mirror"],
    gradient: "from-violet-900/60 to-indigo-900/40",
    imageUrl: "https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&h=360&fit=crop",
  },
  {
    title: "Ocean of Clocks",
    date: "2 days ago",
    emotion: "Anxiety",
    archetype: "The Shadow",
    symbols: ["Water", "Time", "Spiral"],
    gradient: "from-blue-900/60 to-purple-900/40",
    imageUrl: "https://images.unsplash.com/photo-1518709594023-6eab9bab7b23?w=600&h=360&fit=crop",
  },
  {
    title: "The Silver Forest",
    date: "3 days ago",
    emotion: "Peace",
    archetype: "The Sage",
    symbols: ["Tree", "Moon", "Path"],
    gradient: "from-emerald-900/50 to-teal-900/40",
    imageUrl: "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=600&h=360&fit=crop",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col relative overflow-hidden">
      <OnboardingCinematic />
      {/* Animated background orbs */}
      <div className="absolute top-[-5%] left-[-5%] w-[55%] h-[55%] bg-primary/12 rounded-full blur-[160px] animate-orb-drift pointer-events-none" />
      <div className="absolute top-[20%] right-[-10%] w-[40%] h-[40%] bg-primary/8 rounded-full blur-[130px] animate-float-slow pointer-events-none" style={{ animationDelay: "3s" }} />
      <div className="absolute bottom-[10%] left-[20%] w-[35%] h-[35%] bg-accent/6 rounded-full blur-[120px] animate-float-slow pointer-events-none" style={{ animationDelay: "6s" }} />

      {/* Star field */}
      <div className="absolute inset-0 pointer-events-none">
        <StarField />
      </div>

      {/* Nav */}
      <header className="absolute top-0 inset-x-0 h-20 px-6 md:px-12 flex items-center justify-between z-20">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-primary/20 flex items-center justify-center border border-primary/30 glow-primary-sm">
            <Moon className="h-5 w-5 text-primary" />
          </div>
          <span className="font-serif text-xl font-semibold tracking-tight">NightLog</span>
        </div>
        <nav className="flex items-center gap-3">
          <Link href="/explore">
            <Button variant="ghost" className="text-muted-foreground hover:text-foreground hidden md:flex">
              Explore
            </Button>
          </Link>
          <Link href="/sign-in">
            <Button variant="ghost" className="text-muted-foreground hover:text-foreground hidden sm:flex">
              Sign In
            </Button>
          </Link>
          <Link href="/sign-up">
            <Button className="bg-primary text-white hover:bg-primary/90 shadow-lg shadow-primary/25 rounded-full px-5">
              Get Started Free
            </Button>
          </Link>
        </nav>
      </header>

      <main className="flex-1 flex flex-col relative z-10">
        {/* Hero */}
        <section className="px-6 md:px-12 max-w-6xl mx-auto w-full pt-44 pb-28 text-center">
          <div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass border-white/8 text-sm text-muted-foreground mb-10 animate-in fade-in slide-in-from-bottom-4 duration-700"
            style={{ backdropFilter: "blur(12px)" }}
          >
            <Sparkles className="h-3.5 w-3.5 text-accent animate-star-twinkle" />
            <span>Powered by Claude + GPT-Image-1</span>
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block ml-1 animate-pulse" />
          </div>

          <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl font-medium tracking-tight mb-8 animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-150 fill-mode-both text-balance leading-[1.05]">
            Spotify Wrapped for
            <br className="hidden md:block" />
            <span className="relative">
              {" "}your{" "}
              <span
                className="italic"
                style={{
                  background: "linear-gradient(135deg, hsl(260 85% 75%), hsl(35 95% 62%), hsl(260 85% 65%))",
                  backgroundSize: "200% auto",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                  animation: "gradient-shift 4s ease infinite",
                  textShadow: "none",
                }}
              >
                subconscious
              </span>
            </span>
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-12 animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-300 fill-mode-both leading-relaxed">
            Record your dreams each morning. Discover hidden Jungian symbols, emotional patterns,
            and receive unique AI artwork — plus weekly insights into your inner world.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-500 fill-mode-both">
            <Link href="/sign-up">
              <Button
                size="lg"
                className="h-14 px-10 text-base bg-primary text-white hover:bg-primary/90 rounded-full group shadow-2xl shadow-primary/30"
              >
                Start journaling free
                <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Link href="/explore">
              <Button
                size="lg"
                variant="ghost"
                className="h-14 px-10 text-base rounded-full glass border-white/8 hover:bg-white/5"
              >
                <Star className="mr-2 h-4 w-4 text-accent" />
                Explore dream gallery
              </Button>
            </Link>
          </div>

          <p className="mt-5 text-sm text-muted-foreground/60 animate-in fade-in duration-1000 delay-700 fill-mode-both">
            No credit card required · Free to start
          </p>
        </section>

        {/* Dream Preview Cards */}
        <section className="px-6 md:px-12 max-w-7xl mx-auto w-full pb-28">
          <div className="grid md:grid-cols-3 gap-5">
            {dreamPreviews.map((dream, i) => (
              <div
                key={i}
                className="rounded-3xl glass-card card-shimmer card-hover overflow-hidden cursor-pointer group"
                style={{
                  animationDelay: `${i * 100}ms`,
                }}
              >
                {/* Dream artwork image */}
                <div className={`h-44 bg-gradient-to-br ${dream.gradient} relative overflow-hidden`}>
                  <img
                    src={dream.imageUrl}
                    alt={dream.title}
                    className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:opacity-95 group-hover:scale-105 transition-all duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  <div className="absolute top-3 right-3 px-2 py-1 rounded-full bg-black/40 backdrop-blur-sm text-xs text-white/80 flex items-center gap-1">
                    <Sparkles className="h-3 w-3 text-accent" /> AI Artwork
                  </div>
                  <div className="absolute bottom-3 left-3 px-2 py-1 rounded-full glass text-xs text-white/70">
                    {dream.date}
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="font-serif text-lg font-medium mb-3 group-hover:text-primary transition-colors">
                    {dream.title}
                  </h3>
                  <div className="flex items-center gap-2 mb-3 flex-wrap">
                    <span className="tag-pill bg-accent/10 text-accent border-accent/20">
                      {dream.emotion}
                    </span>
                    <span className="tag-pill bg-primary/10 text-primary border-primary/20">
                      {dream.archetype}
                    </span>
                  </div>
                  <div className="flex gap-1.5 flex-wrap">
                    {dream.symbols.map((s) => (
                      <span key={s} className="text-xs text-muted-foreground/70 flex items-center gap-1">
                        <span className="w-1 h-1 rounded-full bg-muted-foreground/40 inline-block" />
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <p className="text-center text-xs text-muted-foreground/50 mt-4">
            Sample dream entries — your journal will look like this
          </p>
        </section>

        {/* Features */}
        <section className="px-6 md:px-12 max-w-7xl mx-auto w-full py-24">
          <div className="text-center mb-16">
            <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground font-medium mb-4 block">
              Everything you need
            </span>
            <h2 className="font-serif text-4xl md:text-5xl font-medium text-balance">
              Your dreams, deeply understood
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            <FeatureCard
              icon={Moon}
              title="Distraction-Free Recording"
              description="A serene, focused editor designed for the hazy moments just after waking. Capture images, emotions and details before they fade."
              delay={0}
            />
            <FeatureCard
              icon={Brain}
              title="Jungian AI Analysis"
              description="Claude identifies your archetypes, shadow figures, and symbolic patterns using the richness of Jungian psychology."
              accent
              delay={100}
            />
            <FeatureCard
              icon={Eye}
              title="AI Dream Artwork"
              description="Each dream is transformed into a unique visual artwork by GPT-Image-1, creating a gallery of your nightly imagination."
              delay={200}
            />
            <FeatureCard
              icon={Activity}
              title="Emotion Tracking"
              description="Track the emotional landscape of your dreams over time — discover moods and feelings your waking mind overlooks."
              delay={300}
            />
            <FeatureCard
              icon={TrendingUp}
              title="Weekly Mind Reports"
              description="Your personal Spotify Wrapped — a weekly digest of dominant themes, symbols, and archetypes across all your dreams."
              accent
              delay={400}
            />
            <FeatureCard
              icon={Share2}
              title="Share & Explore"
              description="Share your dream reports publicly, explore the community repository, and discover what humanity dreams about."
              delay={500}
            />
            <FeatureCard
              icon={Activity}
              title="Dream Cinema"
              description="Replay any dream as an immersive cinematic — Ken Burns artwork, ambient drones, and your narration as floating typewriter text."
              accent
              delay={600}
            />
            <FeatureCard
              icon={Brain}
              title="Dream Connections Graph"
              description="Watch your dreams form a living constellation, linked by shared symbols and Jungian archetypes in a force-directed map."
              delay={700}
            />
            <FeatureCard
              icon={Star}
              title="Dream DNA"
              description="A shareable fingerprint of your subconscious — your archetype ring, symbol cloud, and lucid percentage at a glance."
              accent
              delay={800}
            />
          </div>
        </section>

        {/* How it works */}
        <section className="px-6 md:px-12 max-w-5xl mx-auto w-full py-24">
          <div className="text-center mb-16">
            <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground font-medium mb-4 block">
              The process
            </span>
            <h2 className="font-serif text-4xl md:text-5xl font-medium">
              Simple as waking up
            </h2>
          </div>
          <div className="space-y-6">
            {steps.map((step, i) => {
              const Icon = step.icon;
              return (
                <div
                  key={i}
                  className="glass-card card-hover rounded-2xl p-6 md:p-8 flex items-start gap-6 group"
                >
                  <div className="flex-shrink-0">
                    <div className="font-serif text-5xl font-medium text-primary/15 group-hover:text-primary/30 transition-colors leading-none select-none">
                      {step.n}
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="h-8 w-8 rounded-lg bg-primary/10 border border-primary/15 flex items-center justify-center">
                        <Icon className="h-4 w-4 text-primary" />
                      </div>
                      <h3 className="font-serif text-xl font-medium group-hover:text-primary transition-colors">
                        {step.title}
                      </h3>
                    </div>
                    <p className="text-muted-foreground leading-relaxed">{step.desc}</p>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground/30 group-hover:text-primary/50 transition-colors flex-shrink-0 mt-1 hidden md:block" />
                </div>
              );
            })}
          </div>
        </section>

        {/* CTA Section */}
        <section className="px-6 md:px-12 max-w-4xl mx-auto w-full py-24">
          <div
            className="rounded-3xl p-12 md:p-16 text-center relative overflow-hidden"
            style={{
              background: "linear-gradient(135deg, rgba(139,92,246,0.15) 0%, rgba(139,92,246,0.05) 50%, rgba(251,146,60,0.08) 100%)",
              border: "1px solid rgba(139,92,246,0.2)",
            }}
          >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[60%] h-px bg-gradient-to-r from-transparent via-accent/30 to-transparent" />

            <div className="relative z-10">
              <div className="h-16 w-16 rounded-2xl bg-primary/20 border border-primary/30 flex items-center justify-center mx-auto mb-6 animate-float">
                <Moon className="h-8 w-8 text-primary" />
              </div>
              <h2 className="font-serif text-4xl md:text-5xl font-medium mb-4 text-balance">
                Your subconscious is
                <br />
                <span
                  className="italic"
                  style={{
                    background: "linear-gradient(135deg, hsl(260 85% 75%), hsl(35 95% 62%))",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                  }}
                >
                  already dreaming
                </span>
              </h2>
              <p className="text-muted-foreground max-w-lg mx-auto mb-10 text-lg">
                Start capturing your dreams tonight. Your first Mind Report is waiting on the other side of seven nights.
              </p>
              <Link href="/sign-up">
                <Button
                  size="lg"
                  className="h-14 px-12 text-base bg-primary text-white hover:bg-primary/90 rounded-full group shadow-2xl shadow-primary/30"
                >
                  Begin your journal free
                  <Zap className="ml-2 h-4 w-4 group-hover:scale-110 transition-transform" />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border/30 px-6 md:px-12 py-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-primary/20 flex items-center justify-center border border-primary/25">
              <Moon className="h-4 w-4 text-primary" />
            </div>
            <span className="font-serif font-semibold">NightLog</span>
          </div>
          <p className="text-sm text-muted-foreground/60 text-center">
            Built for the Replit Agent 4 Buildathon · AI-powered dream journaling
          </p>
          <div className="flex items-center gap-6 text-sm text-muted-foreground/60">
            <Link href="/explore">
              <span className="hover:text-foreground transition-colors cursor-pointer">Explore</span>
            </Link>
            <Link href="/sign-in">
              <span className="hover:text-foreground transition-colors cursor-pointer">Sign In</span>
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
