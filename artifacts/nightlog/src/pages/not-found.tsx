import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Moon } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
      <div className="text-center px-6">
        <Moon className="h-16 w-16 text-primary/30 mx-auto mb-6" />
        <h1 className="text-6xl font-serif font-bold text-primary mb-4">404</h1>
        <h2 className="text-2xl font-serif font-medium mb-3">Page not found</h2>
        <p className="text-muted-foreground mb-8">This dream has slipped away.</p>
        <Link href="/">
          <Button className="bg-primary/80 hover:bg-primary text-white">Back to NightLog</Button>
        </Link>
      </div>
    </div>
  );
}
