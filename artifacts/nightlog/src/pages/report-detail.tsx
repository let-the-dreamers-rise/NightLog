import { Layout } from "@/components/layout";
import {
  useGetWeeklyReport,
  useShareWeeklyReport,
  getGetWeeklyReportQueryKey,
} from "@workspace/api-client-react";
import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Sparkles, Copy, Share2, Loader2, Brain, Flame, Hash, Lightbulb, FileText, Download, Moon } from "lucide-react";
import { format, parseISO } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { useRef } from "react";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function GlassCard({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className={`rounded-3xl border border-white/5 overflow-hidden ${className}`}
      style={{ background: "rgba(14, 13, 28, 0.7)", backdropFilter: "blur(24px)" }}
    >
      {children}
    </motion.div>
  );
}

const EMOTION_EMOJI: Record<string, string> = {
  awe: "✨", wonder: "🌟", peace: "🌙", joy: "☀️", love: "💜",
  anxiety: "🌊", fear: "🌑", sadness: "💧", melancholy: "🍂",
  anger: "🔥", curiosity: "🔮", confusion: "🌀", transcendence: "🌌",
  nostalgia: "📖", mystery: "🗝️", revelation: "💡",
};

function WrappedCard({ report, shareUrl }: { report: NonNullable<ReturnType<typeof useGetWeeklyReport>["data"]>; shareUrl: string | null }) {
  const emotionKey = report.dominantEmotion?.toLowerCase() ?? "";
  const emoji = EMOTION_EMOJI[emotionKey] ?? "🌙";

  return (
    <div
      className="rounded-3xl overflow-hidden relative"
      style={{
        background: "linear-gradient(135deg, #0E0829 0%, #1A0A3B 40%, #0A1A2E 100%)",
        border: "1px solid rgba(139,92,246,0.3)",
        boxShadow: "0 0 80px rgba(139,92,246,0.15), inset 0 1px 0 rgba(255,255,255,0.08)",
      }}
    >
      {/* Orb background */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-[80px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-accent/10 rounded-full blur-[60px] pointer-events-none" />
      <div className="absolute inset-0" style={{ background: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%238B5CF6' fill-opacity='0.03'%3E%3Ccircle cx='30' cy='30' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")" }} />

      <div className="relative z-10 p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center">
              <Moon className="h-4 w-4 text-primary" />
            </div>
            <span className="font-serif text-sm font-semibold text-white/80 tracking-wide">NightLog</span>
          </div>
          <span className="text-xs uppercase tracking-[0.25em] text-primary/60 font-medium">Mind Report</span>
        </div>

        {/* Big stat */}
        <div className="mb-8">
          <div className="text-7xl mb-3">{emoji}</div>
          <h2 className="font-serif text-4xl font-medium text-white leading-tight mb-1">
            {report.dominantEmotion ?? "Dreaming"}
          </h2>
          <p className="text-white/50 text-sm">
            {report.dominantArchetype && (
              <span className="text-primary/70">The {report.dominantArchetype} · </span>
            )}
            {report.dreamCount} dream{report.dreamCount !== 1 ? "s" : ""} · {format(parseISO(report.weekStart), "MMM d")}–{format(parseISO(report.weekEnd), "MMM d, yyyy")}
          </p>
        </div>

        {/* Symbols */}
        {report.topSymbols.length > 0 && (
          <div className="mb-8">
            <p className="text-xs uppercase tracking-widest text-white/30 mb-3 font-medium">Recurring Symbols</p>
            <div className="flex flex-wrap gap-2">
              {report.topSymbols.slice(0, 5).map((s) => (
                <span
                  key={s}
                  className="px-3 py-1 rounded-full text-sm font-medium"
                  style={{
                    background: "rgba(139,92,246,0.15)",
                    border: "1px solid rgba(139,92,246,0.3)",
                    color: "#C4B5FD",
                  }}
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Summary snippet */}
        {report.summary && (
          <p className="text-white/50 text-sm leading-relaxed line-clamp-2 mb-8 italic border-l-2 border-primary/30 pl-3">
            {report.summary}
          </p>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between">
          <div className="h-px flex-1 bg-gradient-to-r from-primary/20 to-transparent mr-4" />
          {shareUrl ? (
            <span className="text-xs text-white/25 font-mono truncate max-w-[200px]">{shareUrl.replace(/https?:\/\//, "")}</span>
          ) : (
            <span className="text-xs text-white/25">nightlog.app · dream journal</span>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ReportDetail() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const wrappedCardRef = useRef<HTMLDivElement>(null);

  const { data: report, isLoading } = useGetWeeklyReport(id!, {
    query: { enabled: !!id, queryKey: getGetWeeklyReportQueryKey(id!) },
  });

  const shareMutation = useShareWeeklyReport();

  const handleToggleShare = (share: boolean) => {
    if (!report) return;
    shareMutation.mutate(
      { id: report.id, data: { share } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetWeeklyReportQueryKey(report.id) });
          toast({ title: share ? "Report shared publicly" : "Report is now private" });
        },
        onError: () => {
          toast({ title: "Failed to update sharing", variant: "destructive" });
        },
      }
    );
  };

  const shareToken = report?.shareToken;
  const shareUrl = shareToken
    ? `${window.location.origin}${basePath}/reports/shared/${shareToken}`
    : null;

  const copyShareUrl = () => {
    if (shareUrl) {
      navigator.clipboard.writeText(shareUrl);
      toast({ title: "Share link copied" });
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="animate-pulse space-y-6 max-w-2xl mx-auto">
          <div className="h-8 w-48 bg-card/50 rounded" />
          <div className="h-64 bg-card/30 rounded-3xl" />
          <div className="h-48 bg-card/20 rounded-3xl" />
        </div>
      </Layout>
    );
  }

  if (!report) {
    return (
      <Layout>
        <div className="text-center py-20">
          <p className="text-muted-foreground">Report not found.</p>
          <Button variant="ghost" onClick={() => setLocation("/reports")} className="mt-4">
            Back to Reports
          </Button>
        </div>
      </Layout>
    );
  }

  const isShared = !!shareToken;

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Nav */}
        <Button
          variant="ghost"
          onClick={() => setLocation("/reports")}
          className="text-muted-foreground hover:text-foreground -ml-2"
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Reports
        </Button>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            <FileText className="h-3.5 w-3.5 text-primary" />
            <span className="text-xs uppercase tracking-widest font-medium">Mind Report</span>
          </div>
          <h1 className="text-3xl font-serif font-medium text-foreground" data-testid="report-title">
            Week of {format(parseISO(report.weekStart), "MMMM d")} &mdash;{" "}
            {format(parseISO(report.weekEnd), "MMMM d, yyyy")}
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            {report.dreamCount} dream{report.dreamCount !== 1 ? "s" : ""} analyzed this week
          </p>
        </motion.div>

        {/* Dream Wrapped Card */}
        <motion.div
          ref={wrappedCardRef}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.05 }}
        >
          <WrappedCard report={report} shareUrl={shareUrl} />
          <div className="flex gap-2 mt-3">
            <Button
              size="sm"
              variant="ghost"
              className="text-xs text-muted-foreground hover:text-foreground gap-1.5"
              onClick={() => {
                if (shareUrl) {
                  navigator.clipboard.writeText(shareUrl);
                  toast({ title: "Share link copied to clipboard" });
                } else {
                  toast({ title: "Enable sharing below to get a link", variant: "destructive" });
                }
              }}
            >
              <Copy className="h-3 w-3" /> Copy share link
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="text-xs text-muted-foreground hover:text-foreground gap-1.5"
              onClick={() => {
                toast({ title: "Tip: use your browser's screenshot tool to save this card ✨" });
              }}
            >
              <Download className="h-3 w-3" /> Save card
            </Button>
          </div>
        </motion.div>

        {/* Dominant highlights */}
        {(report.dominantEmotion || report.dominantArchetype) && (
          <div className="grid grid-cols-2 gap-4">
            {report.dominantEmotion && (
              <GlassCard delay={0.1}>
                <div className="p-5 text-center">
                  <div className="h-10 w-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center mx-auto mb-3">
                    <Flame className="h-5 w-5 text-accent" />
                  </div>
                  <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">
                    Dominant Emotion
                  </p>
                  <p className="text-xl font-serif font-medium text-accent capitalize" data-testid="dominant-emotion">
                    {report.dominantEmotion}
                  </p>
                </div>
              </GlassCard>
            )}
            {report.dominantArchetype && (
              <GlassCard delay={0.15}>
                <div className="p-5 text-center">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-3">
                    <Brain className="h-5 w-5 text-primary" />
                  </div>
                  <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">
                    Dominant Archetype
                  </p>
                  <p className="text-xl font-serif font-medium text-primary capitalize" data-testid="dominant-archetype">
                    {report.dominantArchetype}
                  </p>
                </div>
              </GlassCard>
            )}
          </div>
        )}

        {/* Top symbols */}
        {report.topSymbols.length > 0 && (
          <GlassCard delay={0.2}>
            <div className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Hash className="h-3.5 w-3.5 text-primary/70" />
                <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Recurring Symbols
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {report.topSymbols.map((s) => (
                  <span
                    key={s}
                    className="px-3 py-1.5 rounded-xl text-sm font-medium"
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
          </GlassCard>
        )}

        {/* Summary */}
        {report.summary && (
          <GlassCard delay={0.25}>
            <div className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="h-3.5 w-3.5 text-primary/70" />
                <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Weekly Summary
                </h2>
              </div>
              <div
                className="rounded-2xl px-5 py-4 relative overflow-hidden"
                style={{
                  background: "linear-gradient(135deg, rgba(139,92,246,0.08), rgba(6,182,212,0.05))",
                  border: "1px solid rgba(139,92,246,0.15)",
                }}
              >
                <div className="absolute top-0 left-0 w-1 h-full rounded-l-2xl bg-gradient-to-b from-primary via-accent to-cyan-500 opacity-60" />
                <p className="text-foreground/85 leading-relaxed text-sm pl-2 italic" data-testid="report-summary">
                  {report.summary}
                </p>
              </div>
            </div>
          </GlassCard>
        )}

        {/* Insights */}
        {report.insights.length > 0 && (
          <GlassCard delay={0.3}>
            <div className="p-6">
              <div className="flex items-center gap-2 mb-5">
                <Lightbulb className="h-3.5 w-3.5 text-primary/70" />
                <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Insights
                </h2>
              </div>
              <ul className="space-y-4">
                {report.insights.map((insight, i) => (
                  <li key={i} className="flex gap-4" data-testid={`insight-${i}`}>
                    <div
                      className="h-6 w-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold mt-0.5"
                      style={{
                        background: "linear-gradient(135deg, rgba(139,92,246,0.3), rgba(6,182,212,0.2))",
                        border: "1px solid rgba(139,92,246,0.3)",
                        color: "#C4B5FD",
                      }}
                    >
                      {i + 1}
                    </div>
                    <p className="text-foreground/80 leading-relaxed text-sm">{insight}</p>
                  </li>
                ))}
              </ul>
            </div>
          </GlassCard>
        )}

        {/* Share */}
        <GlassCard delay={0.35}>
          <div className="p-6">
            <div className="flex items-center gap-2 mb-5">
              <div className="h-7 w-7 rounded-lg bg-primary/15 flex items-center justify-center">
                <Share2 className="h-3.5 w-3.5 text-primary" />
              </div>
              <h2 className="font-serif text-lg font-medium text-foreground">Share Report</h2>
            </div>
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="share-report-toggle" className="text-foreground font-medium cursor-pointer">
                    Share publicly
                  </Label>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Anyone with the link can view this report
                  </p>
                </div>
                <Switch
                  id="share-report-toggle"
                  checked={isShared}
                  onCheckedChange={(v) => handleToggleShare(v)}
                  disabled={shareMutation.isPending}
                  data-testid="share-report-toggle"
                />
              </div>
              {shareMutation.isPending && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-3 w-3 animate-spin" /> Updating...
                </div>
              )}
              {isShared && shareUrl && (
                <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white/3 border border-white/8">
                  <input
                    readOnly
                    value={shareUrl}
                    className="flex-1 bg-transparent text-xs text-muted-foreground outline-none min-w-0 truncate"
                    data-testid="report-share-url"
                  />
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 w-7 p-0 flex-shrink-0"
                    onClick={copyShareUrl}
                    data-testid="copy-report-share-url"
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </GlassCard>
      </div>
    </Layout>
  );
}
