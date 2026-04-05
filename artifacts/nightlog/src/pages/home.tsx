import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, Moon, Sparkles, Activity } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col relative overflow-hidden">
      {/* Ambient background */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-accent/10 rounded-full blur-[150px] pointer-events-none" />
      
      <header className="absolute top-0 inset-x-0 h-20 px-6 md:px-12 flex items-center justify-between z-20">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30">
            <span className="text-primary font-serif font-bold text-lg leading-none">N</span>
          </div>
          <span className="font-serif text-xl font-semibold tracking-tight">NightLog</span>
        </div>
        <nav className="flex items-center gap-4">
          <Link href="/sign-in">
            <Button variant="ghost" className="text-muted-foreground hover:text-foreground hidden sm:flex">Sign In</Button>
          </Link>
          <Link href="/sign-up">
            <Button className="bg-primary/90 text-white hover:bg-primary">Get Started</Button>
          </Link>
        </nav>
      </header>

      <main className="flex-1 flex flex-col pt-32 pb-20 relative z-10">
        <section className="px-6 md:px-12 max-w-6xl mx-auto w-full pt-12 pb-24 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-sm text-muted-foreground mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <Sparkles className="h-4 w-4 text-accent" />
            <span>AI-powered dream analysis</span>
          </div>
          <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl font-medium tracking-tight mb-6 animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-150 fill-mode-both text-balance">
            Spotify Wrapped for<br className="hidden md:block" /> your <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent italic">subconscious</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-300 fill-mode-both">
            Record your dreams each morning. Discover hidden symbols, emotional patterns, and receive unique AI artwork of your nightly journeys.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-500 fill-mode-both">
            <Link href="/sign-up">
              <Button size="lg" className="w-full sm:w-auto h-14 px-8 text-base bg-primary/90 text-white hover:bg-primary rounded-full group">
                Open your journal
                <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Link href="/explore">
              <Button size="lg" variant="outline" className="w-full sm:w-auto h-14 px-8 text-base rounded-full border-white/10 bg-white/5 hover:bg-white/10">
                Explore public repository
              </Button>
            </Link>
          </div>
        </section>

        <section className="px-6 md:px-12 max-w-7xl mx-auto w-full py-20">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-card/30 border border-white/5 p-8 rounded-3xl backdrop-blur-sm relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-6 opacity-20 group-hover:opacity-50 transition-opacity">
                <Moon className="h-24 w-24 text-primary" />
              </div>
              <h3 className="font-serif text-2xl font-medium mb-3">Record & Reflect</h3>
              <p className="text-muted-foreground">A beautiful, distraction-free space to capture your dreams the moment you wake up.</p>
            </div>
            <div className="bg-card/30 border border-white/5 p-8 rounded-3xl backdrop-blur-sm relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-6 opacity-20 group-hover:opacity-50 transition-opacity">
                <Sparkles className="h-24 w-24 text-accent" />
              </div>
              <h3 className="font-serif text-2xl font-medium mb-3">AI Interpretation</h3>
              <p className="text-muted-foreground">Extract Jungian archetypes and symbols. See your dreams visualized through custom AI artwork.</p>
            </div>
            <div className="bg-card/30 border border-white/5 p-8 rounded-3xl backdrop-blur-sm relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-6 opacity-20 group-hover:opacity-50 transition-opacity">
                <Activity className="h-24 w-24 text-primary" />
              </div>
              <h3 className="font-serif text-2xl font-medium mb-3">Mind Reports</h3>
              <p className="text-muted-foreground">Weekly insights into your emotional landscape and recurring themes.</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}