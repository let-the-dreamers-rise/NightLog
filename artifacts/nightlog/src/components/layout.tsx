import { Link, useLocation } from "wouter";
import { Book, LayoutDashboard, LineChart, Globe, Settings, LogOut, Menu, Moon, Plus, Network, Clock, Fingerprint } from "lucide-react";
import { useClerk, useUser } from "@clerk/react";
import { Button } from "./ui/button";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useState } from "react";

const navItems = [
  { name: "Journal", href: "/journal", icon: Book },
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Connections", href: "/connections", icon: Network },
  { name: "Time Machine", href: "/timeline", icon: Clock },
  { name: "Reports", href: "/reports", icon: LineChart },
  { name: "Explore", href: "/explore", icon: Globe },
];

function NavLinks({ onClose }: { onClose?: () => void }) {
  const [location] = useLocation();
  const { signOut } = useClerk();
  const { user } = useUser();

  return (
    <>
      <div className="space-y-1 flex-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href}>
              <div
                onClick={onClose}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 cursor-pointer text-sm font-medium ${
                  isActive
                    ? "sidebar-item-active text-white"
                    : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                }`}
              >
                <Icon className={`h-4.5 w-4.5 ${isActive ? "text-primary" : ""}`} style={{ height: "18px", width: "18px" }} />
                {item.name}
                {isActive && (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary animate-pulse-glow" />
                )}
              </div>
            </Link>
          );
        })}
      </div>

      <div className="space-y-1">
        <Link href="/journal/new">
          <div
            onClick={onClose}
            className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-primary/15 border border-primary/20 hover:bg-primary/25 transition-all duration-200 cursor-pointer text-sm font-medium text-primary mb-3"
          >
            <Plus style={{ height: "16px", width: "16px" }} />
            Record Dream
          </div>
        </Link>

        <div className="pt-3 border-t border-border/30 space-y-1">
          {user && (
            <Link href={`/dna/${user.id}`}>
              <div
                onClick={onClose}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 cursor-pointer text-sm font-medium ${
                  location.startsWith("/dna")
                    ? "sidebar-item-active text-white"
                    : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                }`}
                data-testid="nav-dna"
              >
                <Fingerprint style={{ height: "18px", width: "18px" }} />
                Dream DNA
              </div>
            </Link>
          )}
          <Link href="/settings">
            <div
              onClick={onClose}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 cursor-pointer text-sm font-medium ${
                location.startsWith("/settings")
                  ? "sidebar-item-active text-white"
                  : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
              }`}
            >
              <Settings style={{ height: "18px", width: "18px" }} />
              Settings
            </div>
          </Link>
          <button
            onClick={() => signOut()}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-muted-foreground hover:bg-destructive/10 hover:text-red-400 transition-all duration-200 text-sm font-medium"
          >
            <LogOut style={{ height: "18px", width: "18px" }} />
            Sign Out
          </button>
        </div>
      </div>
    </>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const { user } = useUser();
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background flex w-full relative">
      {/* Subtle ambient background */}
      <div className="fixed top-0 right-0 w-[40%] h-[50%] bg-primary/6 rounded-full blur-[200px] pointer-events-none" />
      <div className="fixed bottom-0 left-[20%] w-[30%] h-[40%] bg-accent/4 rounded-full blur-[180px] pointer-events-none" />

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-60 flex-col fixed inset-y-0 z-20 px-3 py-4" style={{
        background: "rgba(10, 9, 20, 0.85)",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        borderRight: "1px solid rgba(255,255,255,0.05)",
      }}>
        {/* Logo */}
        <Link href="/dashboard">
          <div className="flex items-center gap-2.5 px-3 py-2 mb-6 cursor-pointer group">
            <div className="h-8 w-8 rounded-xl bg-primary/20 flex items-center justify-center border border-primary/30 group-hover:glow-primary-sm transition-all">
              <Moon className="h-4 w-4 text-primary" />
            </div>
            <span className="font-serif text-lg font-semibold tracking-tight text-foreground">NightLog</span>
          </div>
        </Link>

        <div className="flex-1 flex flex-col overflow-y-auto">
          <NavLinks />
        </div>

        {/* User */}
        {user && (
          <div className="mt-4 pt-4 border-t border-border/20">
            <div className="flex items-center gap-3 px-3 py-2 rounded-xl glass">
              <Avatar className="h-8 w-8 border border-white/10 flex-shrink-0">
                <AvatarImage src={user.imageUrl} />
                <AvatarFallback className="bg-primary/20 text-primary text-xs">
                  {user.firstName?.charAt(0) || "U"}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-medium text-foreground truncate">{user.firstName || "Dreamer"}</span>
                <span className="text-xs text-muted-foreground/60 truncate">{user.primaryEmailAddress?.emailAddress}</span>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Mobile Header */}
      <header
        className="md:hidden fixed top-0 inset-x-0 h-14 z-30 flex items-center justify-between px-4"
        style={{
          background: "rgba(10, 9, 20, 0.9)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(255,255,255,0.05)",
        }}
      >
        <Link href="/dashboard">
          <div className="flex items-center gap-2 cursor-pointer">
            <div className="h-7 w-7 rounded-lg bg-primary/20 flex items-center justify-center border border-primary/30">
              <Moon className="h-3.5 w-3.5 text-primary" />
            </div>
            <span className="font-serif text-base font-semibold tracking-tight text-foreground">NightLog</span>
          </div>
        </Link>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="text-foreground h-8 w-8">
              <Menu className="h-4 w-4" />
            </Button>
          </SheetTrigger>
          <SheetContent
            side="left"
            className="w-60 p-0 flex flex-col px-3 py-4"
            style={{
              background: "rgba(10, 9, 20, 0.97)",
              backdropFilter: "blur(24px)",
              border: "none",
              borderRight: "1px solid rgba(255,255,255,0.05)",
            }}
          >
            <Link href="/dashboard">
              <div className="flex items-center gap-2.5 px-3 py-2 mb-6 cursor-pointer">
                <div className="h-8 w-8 rounded-xl bg-primary/20 flex items-center justify-center border border-primary/30">
                  <Moon className="h-4 w-4 text-primary" />
                </div>
                <span className="font-serif text-lg font-semibold tracking-tight text-foreground">NightLog</span>
              </div>
            </Link>
            <div className="flex-1 flex flex-col">
              <NavLinks onClose={() => setOpen(false)} />
            </div>
            {user && (
              <div className="mt-4 pt-4 border-t border-border/20">
                <div className="flex items-center gap-3 px-3 py-2 rounded-xl glass">
                  <Avatar className="h-8 w-8 border border-white/10 flex-shrink-0">
                    <AvatarImage src={user.imageUrl} />
                    <AvatarFallback className="bg-primary/20 text-primary text-xs">
                      {user.firstName?.charAt(0) || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-medium text-foreground truncate">{user.firstName || "Dreamer"}</span>
                  </div>
                </div>
              </div>
            )}
          </SheetContent>
        </Sheet>
      </header>

      {/* Main Content */}
      <main className="flex-1 md:pl-60 pt-14 md:pt-0 relative z-10 w-full min-h-[100dvh] flex flex-col">
        <div className="flex-1 p-5 md:p-8 max-w-5xl mx-auto w-full">
          {children}
        </div>
      </main>
    </div>
  );
}
