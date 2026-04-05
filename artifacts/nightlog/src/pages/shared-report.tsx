import { Link, useParams } from "wouter";
import {
  useGetSharedWeeklyReport,
  getGetSharedWeeklyReportQueryKey,
} from "@workspace/api-client-react";
import { Sparkles, Moon, Calendar, ArrowRight, FileText } from "lucide-react";
import { format, parseISO } from "date-fns";
import { Button } from "@/components/ui/button";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function SharedReport() {
  const { shareToken } = useParams<{ shareToken: string }>();

  const { data: report, isLoading } = useGetSharedWeeklyReport(shareToken!, {
    query: {
      enabled: !!shareToken,
      queryKey: getGetSharedWeeklyReportQueryKey(shareToken!),
      retry: false,
    },
  });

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

  if (!report) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-center px-4">
        <div>
          <FileText className="h-16 w-16 text-primary/30 mx-auto mb-6" />
          <h1 className="text-2xl font-serif font-medium mb-3">Report not found</h1>
          <p className="text-muted-foreground mb-6">
            This report may have been made private or removed.
          </p>
          <Link href={`${basePath}/sign-up`}>
            <Button variant="outline" className="border-white/10">
              Start your own journal
            </Button>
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
          <Button size="sm" className="bg-primary/80 hover:bg-primary text-white">
            Start journaling free
          </Button>
        </Link>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-12 relative z-10 space-y-8">
        {/* Header */}
        <div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span>Mind Report</span>
            <span className="mx-1">·</span>
            <Calendar className="h-3.5 w-3.5" />
            <span>
              {report.dreamCount} dream{report.dreamCount !== 1 ? "s" : ""}
            </span>
          </div>
          <h1
            className="text-3xl md:text-4xl font-serif font-medium leading-tight"
            data-testid="shared-report-title"
          >
            Week of {format(parseISO(report.weekStart), "MMMM d")} &mdash;{" "}
            {format(parseISO(report.weekEnd), "MMMM d, yyyy")}
          </h1>
        </div>

        {/* Highlights */}
        {(report.dominantEmotion || report.dominantArchetype) && (
          <div className="flex flex-wrap gap-4">
            {report.dominantEmotion && (
              <div className="flex-1 min-w-[140px] rounded-2xl bg-accent/10 border border-accent/20 p-4 text-center">
                <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">
                  Dominant Emotion
                </p>
                <p
                  className="text-lg font-serif font-medium text-accent capitalize"
                  data-testid="dominant-emotion"
                >
                  {report.dominantEmotion}
                </p>
              </div>
            )}
            {report.dominantArchetype && (
              <div className="flex-1 min-w-[140px] rounded-2xl bg-primary/10 border border-primary/20 p-4 text-center">
                <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">
                  Dominant Archetype
                </p>
                <p
                  className="text-lg font-serif font-medium text-primary capitalize"
                  data-testid="dominant-archetype"
                >
                  {report.dominantArchetype}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Top symbols */}
        {report.topSymbols.length > 0 && (
          <div className="rounded-2xl bg-card/30 border border-white/5 p-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
              Recurring Symbols
            </h2>
            <div className="flex flex-wrap gap-2">
              {report.topSymbols.map((s) => (
                <span
                  key={s}
                  className="px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-sm capitalize"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Summary */}
        {report.summary && (
          <div className="rounded-2xl bg-card/30 border border-white/5 p-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
              Weekly Summary
            </h2>
            <p
              className="text-foreground/80 leading-relaxed text-sm"
              data-testid="report-summary"
            >
              {report.summary}
            </p>
          </div>
        )}

        {/* Insights */}
        {report.insights.length > 0 && (
          <div className="rounded-2xl bg-card/30 border border-white/5 p-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">
              Insights
            </h2>
            <ul className="space-y-3">
              {report.insights.map((insight, i) => (
                <li key={i} className="flex gap-3 text-sm">
                  <span className="h-5 w-5 rounded-full bg-primary/20 text-primary flex items-center justify-center flex-shrink-0 text-xs font-bold mt-0.5">
                    {i + 1}
                  </span>
                  <p className="text-foreground/80 leading-relaxed">{insight}</p>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* CTA */}
        <div className="rounded-2xl bg-gradient-to-br from-primary/20 to-accent/10 border border-primary/20 p-8 text-center">
          <Moon className="h-10 w-10 text-primary/60 mx-auto mb-3" />
          <h2 className="font-serif text-2xl font-medium mb-3">
            Discover your own patterns
          </h2>
          <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
            NightLog turns your dreams into weekly insights — your personal Spotify Wrapped
            for the subconscious.
          </p>
          <Link href={`${basePath}/sign-up`}>
            <Button
              size="lg"
              className="bg-primary text-white hover:bg-primary/90 rounded-full px-8 group"
              data-testid="cta-signup"
            >
              Start journaling free
              <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}
