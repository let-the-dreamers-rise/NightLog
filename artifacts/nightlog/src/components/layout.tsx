import { Link, useLocation } from "wouter";
import { Book, LayoutDashboard, LineChart, Globe, Settings, LogOut, Menu } from "lucide-react";
import { useClerk, useUser } from "@clerk/react";
import { Button } from "./ui/button";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useState } from "react";

const navItems = [
  { name: "Journal", href: "/journal", icon: Book },
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Reports", href: "/reports", icon: LineChart },
  { name: "Explore", href: "/explore", icon: Globe },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { signOut } = useClerk();
  const { user } = useUser();
  const [open, setOpen] = useState(false);

  const NavLinks = () => (
    <>
      <div className="space-y-1 flex-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href}>
              <div
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors cursor-pointer ${
                  isActive
                    ? "bg-primary/20 text-primary-foreground font-medium"
                    : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                }`}
              >
                <Icon className="h-5 w-5" />
                {item.name}
              </div>
            </Link>
          );
        })}
      </div>
      <div className="pt-4 border-t border-border/50 space-y-1">
        <Link href="/settings">
          <div
            onClick={() => setOpen(false)}
            className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors cursor-pointer ${
              location.startsWith("/settings")
                ? "bg-primary/20 text-primary-foreground font-medium"
                : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
            }`}
          >
            <Settings className="h-5 w-5" />
            Settings
          </div>
        </Link>
        <button
          onClick={() => signOut()}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-muted-foreground hover:bg-destructive/20 hover:text-destructive-foreground transition-colors"
        >
          <LogOut className="h-5 w-5" />
          Sign Out
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-background flex w-full relative">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-background to-background pointer-events-none" />
      
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 flex-col fixed inset-y-0 border-r border-border/50 bg-card/30 backdrop-blur-xl z-20">
        <div className="p-6 flex items-center gap-2">
          <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30">
            <span className="text-primary font-serif font-bold text-lg leading-none">N</span>
          </div>
          <span className="font-serif text-xl font-semibold tracking-tight text-foreground">NightLog</span>
        </div>
        <div className="flex-1 px-4 pb-4 flex flex-col">
          <NavLinks />
          {user && (
            <div className="mt-6 flex items-center gap-3 px-3 py-2">
              <Avatar className="h-8 w-8 border border-white/10">
                <AvatarImage src={user.imageUrl} />
                <AvatarFallback className="bg-primary/20 text-primary-foreground">{user.firstName?.charAt(0) || "U"}</AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <span className="text-sm font-medium text-foreground">{user.firstName}</span>
                <span className="text-xs text-muted-foreground truncate w-32">{user.primaryEmailAddress?.emailAddress}</span>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden fixed top-0 inset-x-0 h-16 border-b border-border/50 bg-background/80 backdrop-blur-xl z-30 flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30">
            <span className="text-primary font-serif font-bold text-sm leading-none">N</span>
          </div>
          <span className="font-serif text-lg font-semibold tracking-tight text-foreground">NightLog</span>
        </div>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="text-foreground">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 bg-card border-border/50 p-0 flex flex-col">
            <div className="p-6 flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30">
                <span className="text-primary font-serif font-bold text-lg leading-none">N</span>
              </div>
              <span className="font-serif text-xl font-semibold tracking-tight text-foreground">NightLog</span>
            </div>
            <div className="flex-1 px-4 pb-4 flex flex-col">
              <NavLinks />
            </div>
          </SheetContent>
        </Sheet>
      </header>

      {/* Main Content */}
      <main className="flex-1 md:pl-64 pt-16 md:pt-0 relative z-10 w-full min-h-[100dvh] flex flex-col">
        <div className="flex-1 p-4 md:p-8 max-w-5xl mx-auto w-full">
          {children}
        </div>
      </main>
    </div>
  );
}