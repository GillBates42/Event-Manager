import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";

export const BaseLayout = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4">
          <nav className="flex gap-4">
            <Button 
              asChild 
              variant={location.pathname === "/events" ? "default" : "ghost"}
            >
              <Link to="/events">Events</Link>
            </Button>
            <Button 
              asChild 
              variant={location.pathname === "/tags" ? "default" : "ghost"}
            >
              <Link to="/tags">Tags</Link>
            </Button>
            <Button 
              asChild 
              variant={location.pathname === "/participants" ? "default" : "ghost"}
            >
              <Link to="/participants">Participants</Link>
            </Button>
          </nav>
        </div>
      </header>
      <main className="container mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  );
};
