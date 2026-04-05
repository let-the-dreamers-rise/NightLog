import { useGetSharedDream, getGetSharedDreamQueryKey } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { Sparkles, Moon, User, Calendar, ArrowRight } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function SharedDream() {
  const { shareToken } = useParams<{ shareToken: string }>();
  const { data: dream, isLoading } = useGetSharedDream(shareToken!, { query: { enabled: !!shareToken, queryKey: getGetSharedDreamQueryKey(shareToken!) } });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="h-16 w-16 rounded-full bg-primary/20" />
          <div className="h-4 w-48 bg-card/50 rounded" />
        </div>
      </div>
    );
  }

  if (!dream) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-center px-4">
        <div>
          <Moon className="h-16 w-16 text-primary/30 mx-auto mb-6" />
          <h1 className="text-2xl font-serif font-medium mb-3">Dream not found</h1>
          <p className="text-muted-foreground mb-6">This dream may have been made private or removed.</p>
          <Link href={`${basePath}/explore`}>
            <Button variant="outline" className="border-white/10">Explore other dreams</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground relative">
      <div className="absolute top-0 left-0 w-[60%] h-[40%] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[40%] h-[40%] bg-accent/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Header */}
      <header className="sticky top-0 z-20 px-6 py-4 flex items-center justify-between bg-background/80 backdrop-blur-xl border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30">
            <span className="text-primary font-serif font-bold text-sm leading-none">N</span>
          </div>
          <span className="font-serif text-lg font-semibold">NightLog</span>
        </div>
        <Link href={`${basePath}/sign-up`}>
          <Button size="sm" className="bg-primary/80 hover:bg-primary text-white">Explore your own subconscious</Button>
        </Link>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-12 relative z-10 space-y-8">
        {/* Hero image */}
        {dream.imageUrl && (
          <div className="rounded-2xl overflow-hidden h-64 shadow-2xl shadow-black/50">
            <img src={dream.imageUrl} alt={dream.title} className="w-full h-full object-cover" data-testid="shared-dream-image" />
          </div>
        )}

        {/* Meta */}
        <div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
            <span className="flex items-center gap-1"><User className="h-3 w-3" /> {dream.authorName ?? "Anonymous"}</span>
            <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {format(new Date(dream.dreamedAt), "MMMM d, yyyy")}</span>
            {dream.lucid && <span className="text-primary">Lucid</span>}
          </div>
          <h1 className="text-3xl md:text-4xl font-serif font-medium leading-tight" data-testid="shared-dream-title">{dream.title}</h1>
        </div>

        {/* Content */}
        <p className="text-foreground/80 leading-relaxed text-lg whitespace-pre-wrap" data-testid="shared-dream-content">{dream.content}</p>

        {/* Analysis */}
        {(dream.symbols.length > 0 || dream.emotions.length > 0 || dream.archetypes.length > 0) && (
          <div className="space-y-4 p-6 rounded-2xl bg-card/30 border border-white/5">
            <div className="flex items-center gap-2 text-sm font-semibold text-primary uppercase tracking-wider">
              <Sparkles className="h-4 w-4" /> AI Analysis
            </div>
            {dream.symbols.length > 0 && (
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Symbols</p>
                <div className="flex flex-wrap gap-2">
                  {dream.symbols.map(s => <span key={s} className="px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-sm">{s}</span>)}
                </div>
              </div>
            )}
            {dream.emotions.length > 0 && (
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Emotions</p>
                <div className="flex flex-wrap gap-2">
                  {dream.emotions.map(e => <span key={e} className="px-3 py-1 rounded-full bg-accent/10 text-accent border border-accent/20 text-sm">{e}</span>)}
                </div>
              </div>
            )}
            {dream.archetypes.length > 0 && (
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Archetypes</p>
                <div className="flex flex-wrap gap-2">
                  {dream.archetypes.map(a => <span key={a} className="px-3 py-1 rounded-full bg-secondary text-secondary-foreground text-sm">{a}</span>)}
                </div>
              </div>
            )}
            {dream.interpretation && (
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Interpretation</p>
                <p className="text-sm text-foreground/70 leading-relaxed italic">{dream.interpretation}</p>
              </div>
            )}
          </div>
        )}

        {/* CTA */}
        <div className="rounded-2xl bg-gradient-to-br from-primary/20 to-accent/10 border border-primary/20 p-8 text-center">
          <Moon className="h-10 w-10 text-primary/60 mx-auto mb-3" />
          <h2 className="font-serif text-2xl font-medium mb-3">What do your dreams say?</h2>
          <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
            Discover your own symbols, archetypes, and patterns. NightLog is free to start.
          </p>
          <Link href={`${basePath}/sign-up`}>
            <Button size="lg" className="bg-primary text-white hover:bg-primary/90 rounded-full px-8 group" data-testid="cta-signup">
              Start your dream journal
              <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}
