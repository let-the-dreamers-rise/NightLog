import { Layout } from "@/components/layout";
import { useListWeeklyReports, useGenerateWeeklyReport, getListWeeklyReportsQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FileText, Sparkles, Loader2, Calendar } from "lucide-react";
import { format, parseISO } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function Reports() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: reports, isLoading } = useListWeeklyReports();
  const generateMutation = useGenerateWeeklyReport();

  const handleGenerate = () => {
    generateMutation.mutate(undefined, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListWeeklyReportsQueryKey() });
        toast({ title: "Mind Report generated", description: "Your weekly insights are ready." });
      },
      onError: (err: unknown) => {
        const msg = (err as { data?: { error?: string } })?.data?.error ?? "Please analyze at least one dream this week first.";
        toast({ title: "Could not generate report", description: msg, variant: "destructive" });
      }
    });
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-serif font-medium tracking-tight mb-1">Mind Reports</h1>
            <p className="text-muted-foreground">Weekly insights from your subconscious.</p>
          </div>
          <Button
            onClick={handleGenerate}
            disabled={generateMutation.isPending}
            className="bg-primary/80 hover:bg-primary text-white shadow-lg shadow-primary/20"
            data-testid="generate-report-button"
          >
            {generateMutation.isPending ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating...</>
            ) : (
              <><Sparkles className="mr-2 h-4 w-4" /> Generate This Week's Report</>
            )}
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => <div key={i} className="h-28 bg-card/30 rounded-xl animate-pulse" />)}
          </div>
        ) : reports?.length === 0 ? (
          <div className="text-center py-20 px-4">
            <div className="mx-auto h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center mb-6">
              <FileText className="h-10 w-10 text-primary/50" />
            </div>
            <h3 className="text-2xl font-serif font-medium mb-2">No reports yet</h3>
            <p className="text-muted-foreground max-w-md mx-auto mb-8">
              Record and analyze your dreams throughout the week, then generate your first Mind Report.
            </p>
            <Button onClick={handleGenerate} disabled={generateMutation.isPending} className="bg-primary/80 hover:bg-primary text-white">
              {generateMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
              Generate Report
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {reports?.map(report => (
              <Link key={report.id} href={`/reports/${report.id}`}>
                <Card className="bg-card/40 hover:bg-card/60 border-white/5 hover:border-white/10 transition-all cursor-pointer group" data-testid={`report-card-${report.id}`}>
                  <CardContent className="p-6 flex items-center gap-5">
                    <div className="h-14 w-14 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-colors">
                      <Calendar className="h-7 w-7 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                        <span>Week of {format(parseISO(report.weekStart), "MMMM d")} &mdash; {format(parseISO(report.weekEnd), "MMMM d, yyyy")}</span>
                      </div>
                      <h3 className="font-serif text-lg font-medium text-foreground group-hover:text-primary transition-colors">
                        {report.dreamCount} dream{report.dreamCount !== 1 ? "s" : ""} analyzed
                      </h3>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {report.dominantEmotion && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-accent/10 text-accent border border-accent/20">{report.dominantEmotion}</span>
                        )}
                        {report.dominantArchetype && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">{report.dominantArchetype}</span>
                        )}
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground flex-shrink-0 hidden md:block">
                      {format(new Date(report.createdAt), "MMM d")}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
