import { Layout } from "@/components/layout";
import { useGetUserPreferences, useUpdateUserPreferences, getGetUserPreferencesQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, Settings as SettingsIcon, User, Bell, Globe } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react";
import { useUser } from "@clerk/react";

export default function Settings() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { user } = useUser();

  const { data: prefs, isLoading } = useGetUserPreferences();
  const updateMutation = useUpdateUserPreferences();

  const [displayName, setDisplayName] = useState("");

  useEffect(() => {
    if (prefs?.displayName !== undefined && prefs.displayName !== null) {
      setDisplayName(prefs.displayName);
    }
  }, [prefs]);

  const handleToggle = (field: "autoAnalyze" | "defaultPublic" | "defaultAnonymous" | "emailWeeklyReport", value: boolean) => {
    updateMutation.mutate({ data: { [field]: value } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetUserPreferencesQueryKey() });
      },
      onError: () => {
        toast({ title: "Failed to update preference", variant: "destructive" });
      }
    });
  };

  const handleSaveDisplayName = () => {
    updateMutation.mutate({ data: { displayName } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetUserPreferencesQueryKey() });
        toast({ title: "Display name updated" });
      }
    });
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="animate-pulse space-y-6 max-w-xl">
          <div className="h-8 w-32 bg-card/50 rounded" />
          {[1,2,3].map(i => <div key={i} className="h-40 bg-card/30 rounded-xl" />)}
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-xl space-y-6">
        <div>
          <h1 className="text-3xl font-serif font-medium tracking-tight mb-1 flex items-center gap-2">
            <SettingsIcon className="h-6 w-6 text-primary" /> Settings
          </h1>
          <p className="text-muted-foreground">Manage your NightLog preferences.</p>
        </div>

        {/* Account */}
        <Card className="bg-card/40 border-white/5">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
              <User className="h-4 w-4" /> Account
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-muted-foreground text-xs">Email</Label>
              <p className="text-foreground text-sm mt-0.5">{user?.primaryEmailAddress?.emailAddress ?? "—"}</p>
            </div>
            <div className="space-y-1">
              <Label htmlFor="display-name" className="text-foreground">Display name</Label>
              <p className="text-xs text-muted-foreground">Shown on public dreams when not anonymous</p>
              <div className="flex gap-2 mt-2">
                <Input
                  id="display-name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={user?.firstName ?? "Your name"}
                  className="bg-background/50 border-white/10"
                  data-testid="display-name-input"
                />
                <Button onClick={handleSaveDisplayName} disabled={updateMutation.isPending} data-testid="save-display-name">
                  {updateMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Analysis */}
        <Card className="bg-card/40 border-white/5">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
              <SettingsIcon className="h-4 w-4" /> Analysis
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <Label htmlFor="auto-analyze" className="text-foreground">Auto-analyze new dreams</Label>
                <p className="text-xs text-muted-foreground mt-0.5">Automatically trigger AI analysis when you save a dream</p>
              </div>
              <Switch
                id="auto-analyze"
                checked={prefs?.autoAnalyze ?? true}
                onCheckedChange={(v) => handleToggle("autoAnalyze", v)}
                data-testid="auto-analyze-toggle"
              />
            </div>
          </CardContent>
        </Card>

        {/* Sharing */}
        <Card className="bg-card/40 border-white/5">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
              <Globe className="h-4 w-4" /> Sharing Defaults
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <Label htmlFor="default-public" className="text-foreground">Share new dreams publicly by default</Label>
                <p className="text-xs text-muted-foreground mt-0.5">New dreams will be added to the repository</p>
              </div>
              <Switch
                id="default-public"
                checked={prefs?.defaultPublic ?? false}
                onCheckedChange={(v) => handleToggle("defaultPublic", v)}
                data-testid="default-public-toggle"
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <div>
                <Label htmlFor="default-anon" className="text-foreground">Share anonymously by default</Label>
                <p className="text-xs text-muted-foreground mt-0.5">Your name won't appear on public dreams</p>
              </div>
              <Switch
                id="default-anon"
                checked={prefs?.defaultAnonymous ?? true}
                onCheckedChange={(v) => handleToggle("defaultAnonymous", v)}
                data-testid="default-anon-toggle"
              />
            </div>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card className="bg-card/40 border-white/5">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
              <Bell className="h-4 w-4" /> Notifications
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between gap-4">
              <div>
                <Label htmlFor="email-reports" className="text-foreground">Weekly Mind Report emails</Label>
                <p className="text-xs text-muted-foreground mt-0.5">Receive your weekly summary by email</p>
              </div>
              <Switch
                id="email-reports"
                checked={prefs?.emailWeeklyReport ?? false}
                onCheckedChange={(v) => handleToggle("emailWeeklyReport", v)}
                data-testid="email-reports-toggle"
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
