import { Layout } from "@/components/layout";
import { useListRepository, getListRepositoryQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Globe, Search, Moon, Sparkles, User } from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

export default function Explore() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();

  const { data, isLoading } = useListRepository({ search: search || undefined, page }, {
    query: { queryKey: getListRepositoryQueryKey({ search: search || undefined, page }) }
  });

  const handleSearch = (val: string) => {
    setSearch(val);
    setPage(1);
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-serif font-medium tracking-tight mb-1 flex items-center gap-2">
            <Globe className="h-7 w-7 text-primary" /> Dream Repository
          </h1>
          <p className="text-muted-foreground">Dreams shared from minds around the world.</p>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search the collective unconscious..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-10 bg-card/50 border-white/10"
            data-testid="search-input"
          />
        </div>

        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1,2,3,4,5,6].map(i => <div key={i} className="h-64 bg-card/30 rounded-xl animate-pulse" />)}
          </div>
        ) : data?.dreams.length === 0 ? (
          <div className="text-center py-20 px-4">
            <div className="mx-auto h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center mb-6">
              <Globe className="h-10 w-10 text-primary/50" />
            </div>
            <h3 className="text-2xl font-serif font-medium mb-2">The repository is quiet</h3>
            <p className="text-muted-foreground max-w-md mx-auto">
              {search ? "No dreams match your search. Try different keywords." : "No dreams have been shared yet. Be the first."}
            </p>
          </div>
        ) : (
          <>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {data?.dreams.map(dream => (
                <Link key={dream.id} href={`/explore/${dream.shareToken}`}>
                  <Card className="group bg-card/40 hover:bg-card/60 transition-all duration-300 border-white/5 hover:border-white/10 cursor-pointer overflow-hidden h-full flex flex-col relative" data-testid={`dream-card-${dream.id}`}>
                    {dream.imageUrl && (
                      <div className="relative h-40 overflow-hidden">
                        <img src={dream.imageUrl} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                        <div className="absolute inset-0 bg-gradient-to-t from-card/90 via-transparent to-transparent" />
                        <div className="absolute top-3 right-3">
                          <span className="text-xs px-2 py-1 rounded-full bg-black/40 backdrop-blur-sm text-white/70 flex items-center gap-1">
                            <Sparkles className="h-3 w-3" /> AI Artwork
                          </span>
                        </div>
                      </div>
                    )}
                    {!dream.imageUrl && (
                      <div className="h-24 bg-gradient-to-br from-primary/10 to-accent/5 flex items-center justify-center">
                        <Moon className="h-8 w-8 text-primary/20" />
                      </div>
                    )}
                    <CardContent className="p-4 flex-1 flex flex-col">
                      <h3 className="font-serif text-lg font-medium text-foreground group-hover:text-primary transition-colors line-clamp-2 mb-2">
                        {dream.title}
                      </h3>
                      <p className="text-muted-foreground text-sm line-clamp-3 flex-1 mb-3">{dream.content}</p>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <User className="h-3 w-3" />
                          <span>{dream.authorName ?? "Anonymous"}</span>
                        </div>
                        <span>{format(new Date(dream.createdAt), "MMM d, yyyy")}</span>
                      </div>
                      {dream.emotions.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-3">
                          {dream.emotions.slice(0, 3).map(e => (
                            <span key={e} className="text-xs px-1.5 py-0.5 rounded-full bg-accent/10 text-accent/80">{e}</span>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>

            {/* Pagination */}
            {data && data.totalPages > 1 && (
              <div className="flex justify-center gap-2">
                <Button variant="outline" size="sm" onClick={() => setPage(p => p - 1)} disabled={page <= 1} className="border-white/10">Previous</Button>
                <span className="px-3 py-1 text-sm text-muted-foreground">{page} / {data.totalPages}</span>
                <Button variant="outline" size="sm" onClick={() => setPage(p => p + 1)} disabled={page >= data.totalPages} className="border-white/10">Next</Button>
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
}
