import { Layout } from "@/components/layout";
import { useGetDream, useAnalyzeDream, useShareDream, useUpdateDream, useDeleteDream, getListDreamsQueryKey, getGetDreamStatsQueryKey, getGetDreamQueryKey } from "@workspace/api-client-react";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Sparkles, Share2, Loader2, Pencil, Trash2, Check, X, Copy, Eye, EyeOff, Brain, Flame, Hash, Quote, Play } from "lucide-react";
import { format } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

const moodColors: Record<string, { bg: string; text: string; border: string; emoji: string }> = {
  happy: { bg: "bg-yellow-500/15", text: "text-yellow-300", border: "border-yellow-500/30", emoji: "☀️" },
  peaceful: { bg: "bg-green-500/15", text: "text-green-300", border: "border-green-500/30", emoji: "🌊" },
  anxious: { bg: "bg-orange-500/15", text: "text-orange-300", border: "border-orange-500/30", emoji: "💨" },
  terrified: { bg: "bg-red-500/15", text: "text-red-300", border: "border-red-500/30", emoji: "⚡" },
  sad: { bg: "bg-blue-500/15", text: "text-blue-300", border: "border-blue-500/30", emoji: "🌧️" },
  neutral: { bg: "bg-gray-500/15", text: "text-gray-300", border: "border-gray-500/30", emoji: "🌙" },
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
        <div className="animate-pulse space-y-6 max-w-3xl mx-auto">
          <div className="h-8 w-64 bg-card/50 rounded" />
          <div className="h-72 bg-card/30 rounded-2xl" />
          <div className="h-56 bg-card/20 rounded-2xl" />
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
        toast({ title: "Analysis complete", description: "Your dream has been interpreted." });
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
        toast({ title: isPublic ? "Dream shared to repository" : "Dream unpublished" });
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

  const mood = dream.mood ? moodColors[dream.mood] : null;

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Top nav */}
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => setLocation("/journal")} className="text-muted-foreground hover:text-foreground -ml-2" data-testid="back-button">
            <ArrowLeft className="mr-2 h-4 w-4" /> Journal
          </Button>
          <div className="flex gap-2">
            {!isEditing ? (
              <>
                <Button
                  size="sm"
                  onClick={() => setLocation(`/cinema/${dream.id}`)}
                  className="bg-primary/15 text-primary hover:bg-primary/25 border border-primary/30 rounded-xl gap-1.5"
                  data-testid="cinema-button"
                >
                  <Play className="h-3.5 w-3.5 fill-current" /> Play in Cinema
                </Button>
                <Button variant="ghost" size="icon" onClick={handleStartEdit} className="h-8 w-8" data-testid="edit-dream-button">
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button variant="ghost" size="icon" onClick={handleDelete} className="h-8 w-8 text-destructive hover:text-destructive" data-testid="delete-dream-button">
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </>
            ) : (
              <>
                <Button size="sm" variant="ghost" onClick={() => setIsEditing(false)}>
                  <X className="mr-1 h-3.5 w-3.5" /> Cancel
                </Button>
                <Button size="sm" onClick={handleSaveEdit} disabled={updateMutation.isPending} data-testid="save-edit-button">
                  {updateMutation.isPending ? <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" /> : <Check className="mr-1 h-3.5 w-3.5" />}
                  Save
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Hero Image */}
        {dream.imageUrl && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="relative rounded-3xl overflow-hidden h-64 md:h-80 group"
          >
            <img src={dream.imageUrl} alt={dream.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" data-testid="dream-image" />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent" />
            <div className="absolute top-4 right-4">
              <span className="text-xs px-2.5 py-1.5 rounded-full bg-black/50 backdrop-blur-md text-white/80 flex items-center gap-1.5 border border-white/10">
                <Sparkles className="h-3 w-3 text-primary" /> AI Artwork
              </span>
            </div>
          </motion.div>
        )}

        {/* Dream content */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="rounded-3xl border border-white/5 overflow-hidden"
          style={{ background: "rgba(14, 13, 28, 0.7)", backdropFilter: "blur(24px)" }}
        >
          <div className="p-6 md:p-8 space-y-5">
            <div>
              {isEditing ? (
                <Input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="text-2xl font-serif font-medium bg-white/5 border-white/10 mb-2"
                  data-testid="edit-title-input"
                />
              ) : (
                <h1 className="text-2xl md:text-3xl font-serif font-medium text-foreground leading-tight" data-testid="dream-title">
                  {dream.title}
                </h1>
              )}
              <div className="flex flex-wrap items-center gap-2 mt-3">
                <span className="text-sm text-muted-foreground" data-testid="dream-date">
                  {format(new Date(dream.dreamedAt), "MMMM d, yyyy")}
                </span>
                {dream.lucid && (
                  <Badge variant="outline" className="text-xs border-primary/30 text-primary bg-primary/10">✨ Lucid</Badge>
                )}
                {mood && dream.mood && (
                  <span className={`text-xs px-2.5 py-1 rounded-full border ${mood.bg} ${mood.text} ${mood.border} flex items-center gap-1`} data-testid="dream-mood">
                    {mood.emoji} {dream.mood}
                  </span>
                )}
                {dream.analysisStatus === "complete" && (
                  <span className="text-xs px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary flex items-center gap-1">
                    <Sparkles className="h-3 w-3" /> AI Analyzed
                  </span>
                )}
              </div>
            </div>

            <div className="border-t border-white/5 pt-4">
              {isEditing ? (
                <Textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  rows={8}
                  className="bg-white/5 border-white/10"
                  data-testid="edit-content-textarea"
                />
              ) : (
                <p className="text-foreground/80 leading-relaxed whitespace-pre-wrap text-base" data-testid="dream-content">
                  {dream.content}
                </p>
              )}
            </div>
          </div>
        </motion.div>

        {/* Analysis */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="rounded-3xl border border-white/5 overflow-hidden"
          style={{ background: "rgba(14, 13, 28, 0.7)", backdropFilter: "blur(24px)" }}
        >
          <div className="p-6 md:p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-serif text-xl font-medium text-foreground flex items-center gap-2">
                <div className="h-7 w-7 rounded-lg bg-primary/15 flex items-center justify-center">
                  <Sparkles className="h-3.5 w-3.5 text-primary" />
                </div>
                AI Analysis
              </h2>
              {dream.analysisStatus !== "complete" && (
                <Button
                  size="sm"
                  onClick={handleAnalyze}
                  disabled={analyzeMutation.isPending || dream.analysisStatus === "processing"}
                  className="bg-primary/80 hover:bg-primary text-white rounded-xl shadow-lg shadow-primary/20"
                  data-testid="analyze-button"
                >
                  {(analyzeMutation.isPending || dream.analysisStatus === "processing") ? (
                    <><Loader2 className="mr-2 h-3 w-3 animate-spin" /> Analyzing...</>
                  ) : (
                    <><Sparkles className="mr-2 h-3 w-3" /> Analyze Dream</>
                  )}
                </Button>
              )}
            </div>

            {dream.analysisStatus === "complete" ? (
              <div className="space-y-7">
                {/* Symbols */}
                {dream.symbols.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Hash className="h-3.5 w-3.5 text-primary/70" />
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Symbols</h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {dream.symbols.map(s => (
                        <span
                          key={s}
                          className="px-3 py-1.5 rounded-xl text-sm font-medium transition-all hover:scale-105"
                          style={{
                            background: "linear-gradient(135deg, rgba(139,92,246,0.15), rgba(139,92,246,0.08))",
                            border: "1px solid rgba(139,92,246,0.25)",
                            color: "#C4B5FD",
                          }}
                          data-testid={`symbol-${s}`}
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Emotions */}
                {dream.emotions.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Flame className="h-3.5 w-3.5 text-accent/70" />
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Emotions</h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {dream.emotions.map(e => (
                        <span
                          key={e}
                          className="px-3 py-1.5 rounded-xl text-sm font-medium transition-all hover:scale-105"
                          style={{
                            background: "linear-gradient(135deg, rgba(167,139,250,0.15), rgba(167,139,250,0.08))",
                            border: "1px solid rgba(167,139,250,0.25)",
                            color: "#DDD6FE",
                          }}
                          data-testid={`emotion-${e}`}
                        >
                          {e}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Archetypes */}
                {dream.archetypes.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Brain className="h-3.5 w-3.5 text-cyan-400/70" />
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Jungian Archetypes</h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {dream.archetypes.map(a => (
                        <span
                          key={a}
                          className="px-3 py-1.5 rounded-xl text-sm font-medium transition-all hover:scale-105"
                          style={{
                            background: "linear-gradient(135deg, rgba(6,182,212,0.15), rgba(6,182,212,0.08))",
                            border: "1px solid rgba(6,182,212,0.25)",
                            color: "#67E8F9",
                          }}
                          data-testid={`archetype-${a}`}
                        >
                          {a}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Interpretation */}
                {dream.interpretation && (
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Quote className="h-3.5 w-3.5 text-muted-foreground/70" />
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Jungian Interpretation</h3>
                    </div>
                    <div
                      className="rounded-2xl px-5 py-4 relative overflow-hidden"
                      style={{
                        background: "linear-gradient(135deg, rgba(139,92,246,0.08), rgba(6,182,212,0.05))",
                        border: "1px solid rgba(139,92,246,0.15)",
                      }}
                    >
                      <div className="absolute top-0 left-0 w-1 h-full rounded-l-2xl bg-gradient-to-b from-primary via-accent to-cyan-500 opacity-60" />
                      <p className="text-foreground/85 leading-relaxed text-sm italic pl-2" data-testid="interpretation">
                        {dream.interpretation}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ) : dream.analysisStatus === "pending" ? (
              <div className="text-center py-8">
                <div className="h-16 w-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="h-8 w-8 text-primary/40" />
                </div>
                <h3 className="font-serif text-lg font-medium mb-2">Ready for Analysis</h3>
                <p className="text-muted-foreground text-sm max-w-sm mx-auto">
                  Click "Analyze Dream" to unlock AI-powered insights, symbol extraction, and Jungian archetype analysis.
                </p>
              </div>
            ) : dream.analysisStatus === "processing" ? (
              <div className="text-center py-8">
                <div className="h-16 w-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-4 animate-pulse">
                  <Loader2 className="h-8 w-8 text-primary animate-spin" />
                </div>
                <h3 className="font-serif text-lg font-medium mb-2">The Subconscious Speaks...</h3>
                <p className="text-muted-foreground text-sm">
                  Claude is analyzing your dream. This may take a moment.
                </p>
              </div>
            ) : (
              <p className="text-destructive text-sm">Analysis failed. Please try again.</p>
            )}
          </div>
        </motion.div>

        {/* Sharing */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="rounded-3xl border border-white/5 overflow-hidden"
          style={{ background: "rgba(14, 13, 28, 0.7)", backdropFilter: "blur(24px)" }}
        >
          <div className="p-6 md:p-8">
            <h2 className="font-serif text-xl font-medium text-foreground flex items-center gap-2 mb-6">
              <div className="h-7 w-7 rounded-lg bg-primary/15 flex items-center justify-center">
                <Share2 className="h-3.5 w-3.5 text-primary" />
              </div>
              Share to Dream Repository
            </h2>
            <div className="space-y-5">
              <div className="flex items-center justify-between py-1">
                <div>
                  <Label htmlFor="public-toggle" className="text-foreground font-medium cursor-pointer">Share publicly</Label>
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
                  <div className="border-t border-white/5 pt-4 flex items-center justify-between">
                    <div>
                      <Label htmlFor="anon-toggle" className="text-foreground font-medium flex items-center gap-2 cursor-pointer">
                        {dream.isAnonymous ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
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
                    <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white/3 border border-white/8">
                      <input readOnly value={shareUrl} className="flex-1 bg-transparent text-xs text-muted-foreground outline-none" data-testid="share-url" />
                      <Button size="sm" variant="ghost" onClick={copyShareUrl} className="h-7 w-7 p-0 flex-shrink-0" data-testid="copy-share-url">
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </Layout>
  );
}
