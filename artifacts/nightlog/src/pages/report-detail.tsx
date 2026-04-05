import { Layout } from "@/components/layout";
import {
  useGetWeeklyReport,
  useShareWeeklyReport,
  getGetWeeklyReportQueryKey,
} from "@workspace/api-client-react";
import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Sparkles, Copy, Share2, Loader2 } from "lucide-react";
import { format, parseISO } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function ReportDetail() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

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
          <div className="h-64 bg-card/30 rounded-xl" />
          <div className="h-48 bg-card/20 rounded-xl" />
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
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={() => setLocation("/reports")}
            className="text-muted-foreground hover:text-foreground -ml-2"
          >
            <ArrowLeft className="mr-2 h-4 w-4" /> Reports
          </Button>
        </div>

        <div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span>Mind Report</span>
          </div>
          <h1
            className="text-3xl font-serif font-medium text-foreground"
            data-testid="report-title"
          >
            Week of {format(parseISO(report.weekStart), "MMMM d")} &mdash;{" "}
            {format(parseISO(report.weekEnd), "MMMM d, yyyy")}
          </h1>
          <p className="text-muted-foreground mt-1">
            {report.dreamCount} dream{report.dreamCount !== 1 ? "s" : ""} this week
          </p>
        </div>

        {/* Highlights */}
        {(report.dominantEmotion || report.dominantArchetype) && (
          <div className="flex flex-wrap gap-4">
            {report.dominantEmotion && (
              <Card className="bg-accent/10 border-accent/20 flex-1 min-w-[140px]">
                <CardContent className="p-4 text-center">
                  <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">
                    Dominant Emotion
                  </p>
                  <p
                    className="text-lg font-serif font-medium text-accent capitalize"
                    data-testid="dominant-emotion"
                  >
                    {report.dominantEmotion}
                  </p>
                </CardContent>
              </Card>
            )}
            {report.dominantArchetype && (
              <Card className="bg-primary/10 border-primary/20 flex-1 min-w-[140px]">
                <CardContent className="p-4 text-center">
                  <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">
                    Dominant Archetype
                  </p>
                  <p
                    className="text-lg font-serif font-medium text-primary capitalize"
                    data-testid="dominant-archetype"
                  >
                    {report.dominantArchetype}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Top symbols */}
        {report.topSymbols.length > 0 && (
          <Card className="bg-card/40 border-white/5">
            <CardContent className="p-5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                Recurring Symbols
              </h2>
              <div className="flex flex-wrap gap-2">
                {report.topSymbols.map((s) => (
                  <span
                    key={s}
                    className="px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-sm capitalize"
                    data-testid={`symbol-${s}`}
                  >
                    {s}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Summary */}
        {report.summary && (
          <Card className="bg-card/40 border-white/5">
            <CardContent className="p-5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                Weekly Summary
              </h2>
              <p
                className="text-foreground/80 leading-relaxed text-sm"
                data-testid="report-summary"
              >
                {report.summary}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Insights */}
        {report.insights.length > 0 && (
          <Card className="bg-card/40 border-white/5">
            <CardContent className="p-5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">
                Insights
              </h2>
              <ul className="space-y-3">
                {report.insights.map((insight, i) => (
                  <li key={i} className="flex gap-3 text-sm" data-testid={`insight-${i}`}>
                    <span className="h-5 w-5 rounded-full bg-primary/20 text-primary flex items-center justify-center flex-shrink-0 text-xs font-bold mt-0.5">
                      {i + 1}
                    </span>
                    <p className="text-foreground/80 leading-relaxed">{insight}</p>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {/* Share */}
        <Card className="bg-card/40 border-white/5">
          <CardContent className="p-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4 flex items-center gap-2">
              <Share2 className="h-4 w-4" /> Share Report
            </h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <Label htmlFor="share-report-toggle" className="text-foreground">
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
                <div className="flex items-center gap-2 p-3 bg-background/50 rounded-lg border border-white/5">
                  <input
                    readOnly
                    value={shareUrl}
                    className="flex-1 bg-transparent text-xs text-muted-foreground outline-none min-w-0 truncate"
                    data-testid="report-share-url"
                  />
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={copyShareUrl}
                    data-testid="copy-report-share-url"
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
