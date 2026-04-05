import { Layout } from "@/components/layout";
import { useListDreams } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Search, Sparkles, Moon, Clock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { format } from "date-fns";
import { useState } from "react";

export default function Journal() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useListDreams({ search: search || undefined });

  return (
    <Layout>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-serif font-medium tracking-tight mb-1 text-foreground">Your Journal</h1>
          <p className="text-muted-foreground">A record of your nightly journeys.</p>
        </div>
        <Link href="/journal/new">
          <Button className="bg-primary/90 text-white hover:bg-primary shadow-lg shadow-primary/20">
            <Plus className="mr-2 h-4 w-4" /> Record Dream
          </Button>
        </Link>
      </div>

      <div className="relative mb-8">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input 
          placeholder="Search your dreams..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 bg-card/50 border-white/10"
        />
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map(i => (
            <Card key={i} className="bg-card/30 border-white/5 animate-pulse h-64" />
          ))}
        </div>
      ) : data?.dreams.length === 0 ? (
        <div className="text-center py-20 px-4">
          <div className="mx-auto h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center mb-6">
            <Moon className="h-10 w-10 text-primary/50" />
          </div>
          <h3 className="text-2xl font-serif font-medium mb-2 text-foreground">Your first dream is waiting</h3>
          <p className="text-muted-foreground max-w-md mx-auto mb-8">
            The subconscious speaks in symbols. Start recording your dreams to discover their meaning.
          </p>
          <Link href="/journal/new">
            <Button variant="outline" className="border-primary/20 hover:bg-primary/10 text-primary">
              Record a Dream
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {data?.dreams.map((dream, i) => (
            <Link key={dream.id} href={`/journal/${dream.id}`}>
              <Card className="group bg-card/40 hover:bg-card/60 transition-all duration-300 border-white/5 hover:border-white/10 cursor-pointer overflow-hidden h-full flex flex-col relative">
                {dream.imageUrl && (
                  <div className="absolute inset-0 z-0 opacity-20 group-hover:opacity-30 transition-opacity duration-500">
                    <img src={dream.imageUrl} alt="" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
                  </div>
                )}
                <CardContent className="p-5 flex-1 flex flex-col relative z-10">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
                    <Clock className="h-3.5 w-3.5" />
                    {format(new Date(dream.dreamedAt), "MMMM d, yyyy")}
                  </div>
                  <h3 className="font-serif text-xl font-medium mb-2 line-clamp-2 text-foreground group-hover:text-primary transition-colors">
                    {dream.title}
                  </h3>
                  <p className="text-muted-foreground text-sm line-clamp-3 mb-4 flex-1">
                    {dream.content}
                  </p>
                  <div className="flex flex-wrap gap-2 mt-auto">
                    {dream.mood && (
                      <span className="px-2 py-1 rounded-md bg-secondary text-secondary-foreground text-xs">
                        {dream.mood}
                      </span>
                    )}
                    {dream.analysisStatus === 'complete' ? (
                      <span className="px-2 py-1 rounded-md bg-accent/10 text-accent border border-accent/20 flex items-center gap-1 text-xs">
                        <Sparkles className="h-3 w-3" /> Analyzed
                      </span>
                    ) : dream.analysisStatus === 'processing' ? (
                      <span className="px-2 py-1 rounded-md bg-white/5 text-muted-foreground border border-white/10 text-xs">
                        Processing...
                      </span>
                    ) : null}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </Layout>
  );
}