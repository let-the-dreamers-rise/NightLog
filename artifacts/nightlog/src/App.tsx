import { useEffect, useRef } from "react";
import { ClerkProvider, SignIn, SignUp, Show, useClerk } from "@clerk/react";
import { Switch, Route, useLocation, Router as WouterRouter, Redirect } from "wouter";
import { QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

// Pages
import Home from "@/pages/home";
import Journal from "@/pages/journal";
import JournalNew from "@/pages/journal-new";
import JournalDetail from "@/pages/journal-detail";
import Dashboard from "@/pages/dashboard";
import Reports from "@/pages/reports";
import ReportDetail from "@/pages/report-detail";
import Explore from "@/pages/explore";
import SharedDream from "@/pages/shared-dream";
import SharedReport from "@/pages/shared-report";
import Settings from "@/pages/settings";
import Cinema from "@/pages/cinema";
import Connections from "@/pages/connections";
import Timeline from "@/pages/timeline";
import Dna from "@/pages/dna";
import NotFound from "@/pages/not-found";
import { QuickCapture } from "@/components/quick-capture";
import { WakeUpReplay } from "@/components/wake-up-replay";

const clerkPubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
// In production, proxy Clerk's Frontend API through our own domain so Clerk JS
// loads correctly on .replit.app and any custom domain (no CNAME needed).
// In development, fall back to an explicit env override or no proxy.
const clerkProxyUrl = import.meta.env.PROD
  ? `${window.location.origin}/api/__clerk`
  : (import.meta.env.VITE_CLERK_PROXY_URL ?? undefined);
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

if (!clerkPubKey) {
  throw new Error("Missing VITE_CLERK_PUBLISHABLE_KEY in .env file");
}

function SignInPage() {
  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/20 via-background to-background z-0" />
      <div className="relative z-10 animate-in fade-in zoom-in duration-700">
        <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} appearance={{
          elements: {
            rootBox: "mx-auto",
            card: "bg-card/50 backdrop-blur-xl border border-white/10 shadow-2xl",
            headerTitle: "text-foreground font-serif text-2xl",
            headerSubtitle: "text-muted-foreground",
            socialButtonsBlockButton: "bg-white/5 border-white/10 text-foreground hover:bg-white/10",
            dividerLine: "bg-white/10",
            dividerText: "text-muted-foreground",
            formFieldLabel: "text-foreground",
            formFieldInput: "bg-background border-white/10 text-foreground",
            formButtonPrimary: "bg-primary text-primary-foreground hover:bg-primary/90",
            footerActionText: "text-muted-foreground",
            footerActionLink: "text-primary hover:text-primary/90"
          }
        }} />
      </div>
    </div>
  );
}

function SignUpPage() {
  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/20 via-background to-background z-0" />
      <div className="relative z-10 animate-in fade-in zoom-in duration-700">
        <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} appearance={{
          elements: {
            rootBox: "mx-auto",
            card: "bg-card/50 backdrop-blur-xl border border-white/10 shadow-2xl",
            headerTitle: "text-foreground font-serif text-2xl",
            headerSubtitle: "text-muted-foreground",
            socialButtonsBlockButton: "bg-white/5 border-white/10 text-foreground hover:bg-white/10",
            dividerLine: "bg-white/10",
            dividerText: "text-muted-foreground",
            formFieldLabel: "text-foreground",
            formFieldInput: "bg-background border-white/10 text-foreground",
            formButtonPrimary: "bg-primary text-primary-foreground hover:bg-primary/90",
            footerActionText: "text-muted-foreground",
            footerActionLink: "text-primary hover:text-primary/90"
          }
        }} />
      </div>
    </div>
  );
}

function HomeRedirect() {
  return (
    <>
      <Show when="signed-in">
        <Redirect to="/journal" />
      </Show>
      <Show when="signed-out">
        <Home />
      </Show>
    </>
  );
}

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const queryClient = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (
        prevUserIdRef.current !== undefined &&
        prevUserIdRef.current !== userId
      ) {
        queryClient.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, queryClient]);

  return null;
}

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();

  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkQueryClientCacheInvalidator />
        <Switch>
          <Route path="/" component={HomeRedirect} />
          <Route path="/sign-in/*?" component={SignInPage} />
          <Route path="/sign-up/*?" component={SignUpPage} />
          
          <Route path="/journal" component={Journal} />
          <Route path="/journal/new" component={JournalNew} />
          <Route path="/journal/:id" component={JournalDetail} />
          
          <Route path="/dashboard" component={Dashboard} />
          
          <Route path="/reports" component={Reports} />
          <Route path="/reports/:id" component={ReportDetail} />
          
          <Route path="/explore" component={Explore} />
          <Route path="/explore/:shareToken" component={SharedDream} />
          
          <Route path="/reports/shared/:shareToken" component={SharedReport} />
          
          <Route path="/settings" component={Settings} />

          <Route path="/cinema/:id" component={Cinema} />
          <Route path="/connections" component={Connections} />
          <Route path="/timeline" component={Timeline} />
          <Route path="/dna/:username" component={Dna} />

          <Route component={NotFound} />
        </Switch>
        <QuickCapture />
        <WakeUpReplay />
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  return (
    <WouterRouter base={basePath}>
      <TooltipProvider>
        <ClerkProviderWithRoutes />
        <Toaster />
      </TooltipProvider>
    </WouterRouter>
  );
}

export default App;