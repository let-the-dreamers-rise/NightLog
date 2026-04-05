import { Layout } from "@/components/layout";
import { useGetWeeklyReport, getGetWeeklyReportQueryKey } from "@workspace/api-client-react";
import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Sparkles, Copy } from "lucide-react";
import { format, parseISO } from "date-fns";
import { useToast } from "@/hooks/use-toast";

export default function ReportDetail() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { data: report, isLoading } = useGetWeeklyReport(id!, { query: { enabled: !!id, queryKey: getGetWeeklyReportQueryKey(id!) } });

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({ title: "Link copied" });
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
          <Button variant="ghost" onClick={() => setLocation("/reports")} className="mt-4">Back to Reports</Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => setLocation("/reports")} className="text-muted-foreground hover:text-foreground -ml-2">
            <ArrowLeft className="mr-2 h-4 w-4" /> Reports
          </Button>
          <Button variant="ghost" size="sm" onClick={handleCopyLink} data-testid="copy-report-link">
            <Copy className="mr-2 h-3 w-3" /> Copy Link
          </Button>
        </div>

        <div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span>Mind Report</span>
          </div>
          <h1 className="text-3xl font-serif font-medium text-foreground" data-testid="report-title">
            Week of {format(parseISO(report.weekStart), "MMMM d")} &mdash; {format(parseISO(report.weekEnd), "MMMM d, yyyy")}
          </h1>
          <p className="text-muted-foreground mt-1">{report.dreamCount} dream{report.dreamCount !== 1 ? "s" : ""} this week</p>
        </div>

        {/* Highlights */}
        {(report.dominantEmotion || report.dominantArchetype) && (
          <div className="flex flex-wrap gap-4">
            {report.dominantEmotion && (
              <Card className="bg-accent/10 border-accent/20 flex-1 min-w-[140px]">
                <CardContent className="p-4 text-center">
                  <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Dominant Emotion</p>
                  <p className="text-lg font-serif font-medium text-accent capitalize" data-testid="dominant-emotion">{report.dominantEmotion}</p>
                </CardContent>
              </Card>
            )}
            {report.dominantArchetype && (
              <Card className="bg-primary/10 border-primary/20 flex-1 min-w-[140px]">
                <CardContent className="p-4 text-center">
                  <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Dominant Archetype</p>
                  <p className="text-lg font-serif font-medium text-primary capitalize" data-testid="dominant-archetype">{report.dominantArchetype}</p>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Top symbols */}
        {report.topSymbols.length > 0 && (
          <Card className="bg-card/40 border-white/5">
            <CardContent className="p-5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Recurring Symbols</h2>
              <div className="flex flex-wrap gap-2">
                {report.topSymbols.map(s => (
                  <span key={s} className="px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-sm capitalize" data-testid={`symbol-${s}`}>{s}</span>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Summary */}
        {report.summary && (
          <Card className="bg-card/40 border-white/5">
            <CardContent className="p-5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Weekly Summary</h2>
              <p className="text-foreground/80 leading-relaxed text-sm" data-testid="report-summary">{report.summary}</p>
            </CardContent>
          </Card>
        )}

        {/* Insights */}
        {report.insights.length > 0 && (
          <Card className="bg-card/40 border-white/5">
            <CardContent className="p-5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">Insights</h2>
              <ul className="space-y-3">
                {report.insights.map((insight, i) => (
                  <li key={i} className="flex gap-3 text-sm" data-testid={`insight-${i}`}>
                    <span className="h-5 w-5 rounded-full bg-primary/20 text-primary flex items-center justify-center flex-shrink-0 text-xs font-bold mt-0.5">{i + 1}</span>
                    <p className="text-foreground/80 leading-relaxed">{insight}</p>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}
