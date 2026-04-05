import { Layout } from "@/components/layout";
import { useListDreams } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Plus, Search, Sparkles, Moon, Clock, ChevronRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { format } from "date-fns";
import { useState } from "react";

export default function Journal() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useListDreams({ search: search || undefined });

  return (
    <Layout>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs uppercase tracking-[0.15em] text-muted-foreground/60 font-medium mb-1">
            Dream Library
          </p>
          <h1 className="text-3xl font-serif font-medium tracking-tight text-foreground">
            Your Journal
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {data?.dreams.length
              ? `${data.dreams.length} dream${data.dreams.length !== 1 ? "s" : ""} recorded`
              : "A record of your nightly journeys"}
          </p>
        </div>
        <Link href="/journal/new">
          <Button className="bg-primary text-white hover:bg-primary/90 shadow-lg shadow-primary/20 rounded-xl gap-2 self-start md:self-auto">
            <Plus className="h-4 w-4" /> Record Dream
          </Button>
        </Link>
      </div>

      {/* Search */}
      <div className="relative mb-8">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50 pointer-events-none" />
        <Input
          placeholder="Search your dreams..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 h-11 bg-white/3 border-white/8 rounded-xl focus:border-primary/30 transition-colors placeholder:text-muted-foreground/40"
        />
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="glass-card rounded-2xl animate-pulse h-64" />
          ))}
        </div>
      ) : data?.dreams.length === 0 ? (
        <div className="text-center py-24 px-4">
          <div className="mx-auto h-24 w-24 rounded-3xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-8 animate-float">
            <Moon className="h-12 w-12 text-primary/40" />
          </div>
          <h3 className="text-2xl font-serif font-medium mb-3 text-foreground">
            {search ? "No dreams found" : "Your first dream is waiting"}
          </h3>
          <p className="text-muted-foreground max-w-sm mx-auto mb-8 leading-relaxed">
            {search
              ? `No dreams match "${search}". Try a different search.`
              : "The subconscious speaks in symbols. Start recording your dreams to discover their hidden meaning."}
          </p>
          {!search && (
            <Link href="/journal/new">
              <Button className="bg-primary text-white hover:bg-primary/90 rounded-full px-8 shadow-lg shadow-primary/20">
                Record a Dream
              </Button>
            </Link>
          )}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {data?.dreams.map((dream) => (
            <Link key={dream.id} href={`/journal/${dream.id}`}>
              <div className="group glass-card card-shimmer card-hover rounded-2xl overflow-hidden cursor-pointer h-full flex flex-col relative">
                {/* Background image */}
                {dream.imageUrl && (
                  <div className="absolute inset-0 z-0">
                    <img
                      src={dream.imageUrl}
                      alt=""
                      className="w-full h-full object-cover opacity-15 group-hover:opacity-25 transition-opacity duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-card via-card/90 to-card/60" />
                  </div>
                )}

                {/* Image preview strip if available */}
                {dream.imageUrl && (
                  <div className="h-36 relative z-10 overflow-hidden">
                    <img
                      src={dream.imageUrl}
                      alt=""
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-card/90 to-transparent" />
                  </div>
                )}

                {!dream.imageUrl && (
                  <div className="h-24 relative z-10 bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center">
                    <Moon className="h-10 w-10 text-primary/20 group-hover:text-primary/35 transition-colors" />
                  </div>
                )}

                <div className="p-5 flex-1 flex flex-col relative z-10">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground/60 mb-3">
                    <Clock className="h-3 w-3" />
                    {format(new Date(dream.dreamedAt), "MMMM d, yyyy")}
                  </div>
                  <h3 className="font-serif text-lg font-medium mb-2 line-clamp-2 text-foreground group-hover:text-primary transition-colors leading-snug">
                    {dream.title}
                  </h3>
                  <p className="text-muted-foreground text-xs line-clamp-2 mb-4 flex-1 leading-relaxed">
                    {dream.content}
                  </p>
                  <div className="flex items-center justify-between mt-auto">
                    <div className="flex flex-wrap gap-1.5">
                      {dream.mood && (
                        <span className="tag-pill bg-secondary text-secondary-foreground border-white/8 text-xs">
                          {dream.mood}
                        </span>
                      )}
                      {dream.analysisStatus === "complete" && (
                        <span className="tag-pill bg-primary/10 text-primary border-primary/20 text-xs flex items-center gap-1">
                          <Sparkles className="h-3 w-3" /> Analyzed
                        </span>
                      )}
                      {dream.analysisStatus === "processing" && (
                        <span className="tag-pill bg-white/5 text-muted-foreground border-white/8 text-xs">
                          <span className="inline-block w-1.5 h-1.5 rounded-full bg-accent animate-pulse mr-1" />
                          Processing
                        </span>
                      )}
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground/20 group-hover:text-primary/50 transition-colors flex-shrink-0" />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </Layout>
  );
}
