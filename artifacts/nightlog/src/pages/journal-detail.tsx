import { Layout } from "@/components/layout";
import { useGetDream, useAnalyzeDream, useShareDream, useUpdateDream, useDeleteDream, getListDreamsQueryKey, getGetDreamStatsQueryKey, getGetDreamQueryKey } from "@workspace/api-client-react";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Sparkles, Share2, Loader2, Pencil, Trash2, Check, X, Copy, Eye, EyeOff } from "lucide-react";
import { format } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

const moodColors: Record<string, string> = {
  happy: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
  peaceful: "bg-green-500/20 text-green-300 border-green-500/30",
  anxious: "bg-orange-500/20 text-orange-300 border-orange-500/30",
  terrified: "bg-red-500/20 text-red-300 border-red-500/30",
  sad: "bg-blue-500/20 text-blue-300 border-blue-500/30",
  neutral: "bg-gray-500/20 text-gray-300 border-gray-500/30",
};

export default function JournalDetail() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: dream, isLoading } = useGetDream(id!, { query: { enabled: !!id, queryKey: getGetDreamQueryKey(id!) } });
  const analyzeMutation = useAnalyzeDream();
  const shareMutation = useShareDream();
  const updateMutation = useUpdateDream();
  const deleteMutation = useDeleteDream();

  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");

  if (isLoading) {
    return (
      <Layout>
        <div className="animate-pulse space-y-6">
          <div className="h-8 w-64 bg-card/50 rounded" />
          <div className="h-64 bg-card/30 rounded-xl" />
          <div className="h-48 bg-card/20 rounded-xl" />
        </div>
      </Layout>
    );
  }

  if (!dream) {
    return (
      <Layout>
        <div className="text-center py-20">
          <p className="text-muted-foreground">Dream not found.</p>
          <Button variant="ghost" onClick={() => setLocation("/journal")} className="mt-4">Back to Journal</Button>
        </div>
      </Layout>
    );
  }

  const handleAnalyze = () => {
    analyzeMutation.mutate({ id: dream.id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetDreamQueryKey(dream.id) });
        queryClient.invalidateQueries({ queryKey: getGetDreamStatsQueryKey() });
        toast({ title: "Analysis complete", description: "Your dream has been analyzed." });
      },
      onError: () => {
        toast({ title: "Analysis failed", description: "Please try again.", variant: "destructive" });
      }
    });
  };

  const handleShare = (isPublic: boolean, isAnonymous: boolean) => {
    shareMutation.mutate({ id: dream.id, data: { isPublic, isAnonymous } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetDreamQueryKey(dream.id) });
        queryClient.invalidateQueries({ queryKey: getListDreamsQueryKey() });
        toast({ title: isPublic ? "Dream shared" : "Dream unpublished" });
      }
    });
  };

  const handleStartEdit = () => {
    setEditTitle(dream.title);
    setEditContent(dream.content);
    setIsEditing(true);
  };

  const handleSaveEdit = () => {
    updateMutation.mutate({ id: dream.id, data: { title: editTitle, content: editContent } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetDreamQueryKey(dream.id) });
        queryClient.invalidateQueries({ queryKey: getListDreamsQueryKey() });
        setIsEditing(false);
        toast({ title: "Dream updated" });
      }
    });
  };

  const handleDelete = () => {
    if (!confirm("Delete this dream? This cannot be undone.")) return;
    deleteMutation.mutate({ id: dream.id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListDreamsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDreamStatsQueryKey() });
        setLocation("/journal");
        toast({ title: "Dream deleted" });
      }
    });
  };

  const shareUrl = dream.shareToken ? `${window.location.origin}/explore/${dream.shareToken}` : null;

  const copyShareUrl = () => {
    if (shareUrl) {
      navigator.clipboard.writeText(shareUrl);
      toast({ title: "Link copied to clipboard" });
    }
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => setLocation("/journal")} className="text-muted-foreground hover:text-foreground -ml-2" data-testid="back-button">
            <ArrowLeft className="mr-2 h-4 w-4" /> Journal
          </Button>
          <div className="flex gap-2">
            {!isEditing ? (
              <>
                <Button variant="ghost" size="icon" onClick={handleStartEdit} data-testid="edit-dream-button">
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={handleDelete} className="text-destructive hover:text-destructive" data-testid="delete-dream-button">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </>
            ) : (
              <>
                <Button size="sm" variant="ghost" onClick={() => setIsEditing(false)}>
                  <X className="mr-1 h-4 w-4" /> Cancel
                </Button>
                <Button size="sm" onClick={handleSaveEdit} disabled={updateMutation.isPending} data-testid="save-edit-button">
                  {updateMutation.isPending ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Check className="mr-1 h-4 w-4" />}
                  Save
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Hero Image */}
        {dream.imageUrl && (
          <div className="relative rounded-2xl overflow-hidden h-56 md:h-72">
            <img src={dream.imageUrl} alt={dream.title} className="w-full h-full object-cover" data-testid="dream-image" />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
          </div>
        )}

        {/* Dream content */}
        <Card className="bg-card/40 border-white/5">
          <CardContent className="p-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                {isEditing ? (
                  <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className="text-2xl font-serif font-medium bg-background/50 border-white/10 mb-2" data-testid="edit-title-input" />
                ) : (
                  <h1 className="text-2xl md:text-3xl font-serif font-medium text-foreground" data-testid="dream-title">{dream.title}</h1>
                )}
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <span className="text-sm text-muted-foreground" data-testid="dream-date">
                    {format(new Date(dream.dreamedAt), "MMMM d, yyyy")}
                  </span>
                  {dream.lucid && (
                    <Badge variant="outline" className="text-xs border-primary/30 text-primary bg-primary/10">Lucid</Badge>
                  )}
                  {dream.mood && (
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${moodColors[dream.mood] || "bg-secondary"}`} data-testid="dream-mood">{dream.mood}</span>
                  )}
                </div>
              </div>
            </div>

            {isEditing ? (
              <Textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                rows={8}
                className="bg-background/50 border-white/10"
                data-testid="edit-content-textarea"
              />
            ) : (
              <p className="text-foreground/80 leading-relaxed whitespace-pre-wrap" data-testid="dream-content">{dream.content}</p>
            )}
          </CardContent>
        </Card>

        {/* Analysis */}
        <Card className="bg-card/40 border-white/5">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-lg font-medium text-foreground flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" /> AI Analysis
              </h2>
              {dream.analysisStatus !== "complete" && (
                <Button
                  size="sm"
                  onClick={handleAnalyze}
                  disabled={analyzeMutation.isPending || dream.analysisStatus === "processing"}
                  className="bg-primary/80 hover:bg-primary text-white"
                  data-testid="analyze-button"
                >
                  {(analyzeMutation.isPending || dream.analysisStatus === "processing") ? (
                    <><Loader2 className="mr-2 h-3 w-3 animate-spin" /> Analyzing...</>
                  ) : "Analyze Dream"}
                </Button>
              )}
            </div>

            {dream.analysisStatus === "complete" ? (
              <div className="space-y-5">
                {dream.symbols.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Symbols</h3>
                    <div className="flex flex-wrap gap-2">
                      {dream.symbols.map(s => (
                        <span key={s} className="px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-sm" data-testid={`symbol-${s}`}>{s}</span>
                      ))}
                    </div>
                  </div>
                )}
                {dream.emotions.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Emotions</h3>
                    <div className="flex flex-wrap gap-2">
                      {dream.emotions.map(e => (
                        <span key={e} className="px-3 py-1 rounded-full bg-accent/10 text-accent border border-accent/20 text-sm" data-testid={`emotion-${e}`}>{e}</span>
                      ))}
                    </div>
                  </div>
                )}
                {dream.archetypes.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Archetypes</h3>
                    <div className="flex flex-wrap gap-2">
                      {dream.archetypes.map(a => (
                        <span key={a} className="px-3 py-1 rounded-full bg-secondary text-secondary-foreground text-sm" data-testid={`archetype-${a}`}>{a}</span>
                      ))}
                    </div>
                  </div>
                )}
                {dream.interpretation && (
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Interpretation</h3>
                    <p className="text-foreground/80 leading-relaxed text-sm" data-testid="interpretation">{dream.interpretation}</p>
                  </div>
                )}
              </div>
            ) : dream.analysisStatus === "pending" ? (
              <p className="text-muted-foreground text-sm">Click "Analyze Dream" to unlock AI-powered insights, symbol extraction, and Jungian archetype analysis.</p>
            ) : dream.analysisStatus === "processing" ? (
              <div className="flex items-center gap-3 text-muted-foreground text-sm">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                The subconscious is speaking...
              </div>
            ) : (
              <p className="text-destructive text-sm">Analysis failed. Please try again.</p>
            )}
          </CardContent>
        </Card>

        {/* Sharing */}
        <Card className="bg-card/40 border-white/5">
          <CardContent className="p-6">
            <h2 className="font-serif text-lg font-medium text-foreground flex items-center gap-2 mb-4">
              <Share2 className="h-4 w-4 text-primary" /> Sharing
            </h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="public-toggle" className="text-foreground">Share publicly</Label>
                  <p className="text-xs text-muted-foreground mt-0.5">Add to the Dream Repository for others to discover</p>
                </div>
                <Switch
                  id="public-toggle"
                  checked={dream.isPublic}
                  onCheckedChange={(checked) => handleShare(checked, dream.isAnonymous)}
                  disabled={shareMutation.isPending}
                  data-testid="public-toggle"
                />
              </div>
              {dream.isPublic && (
                <>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="anon-toggle" className="text-foreground flex items-center gap-2">
                        {dream.isAnonymous ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                        Share anonymously
                      </Label>
                      <p className="text-xs text-muted-foreground mt-0.5">Hide your name from the repository</p>
                    </div>
                    <Switch
                      id="anon-toggle"
                      checked={dream.isAnonymous}
                      onCheckedChange={(checked) => handleShare(dream.isPublic, checked)}
                      disabled={shareMutation.isPending}
                      data-testid="anon-toggle"
                    />
                  </div>
                  {shareUrl && (
                    <div className="flex items-center gap-2 p-3 bg-background/50 rounded-lg border border-white/5">
                      <input readOnly value={shareUrl} className="flex-1 bg-transparent text-xs text-muted-foreground outline-none" data-testid="share-url" />
                      <Button size="sm" variant="ghost" onClick={copyShareUrl} data-testid="copy-share-url">
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  )}
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
