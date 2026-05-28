import { Link, useLocation } from "wouter";
import { Search, Home, Tv, BookOpen, Bookmark } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const navItems = [
    { name: "Home", path: "/", icon: Home },
    { name: "Anime", path: "/anime", icon: Tv },
    { name: "Manga", path: "/manga", icon: BookOpen },
    { name: "Bookmarks", path: "/bookmarks", icon: Bookmark },
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground pb-16 md:pb-0">
      <header className="sticky top-0 z-50 glass-nav h-16 flex items-center px-4 md:px-8">
        <div className="flex items-center gap-8 w-full max-w-7xl mx-auto">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl font-black tracking-tighter text-gradient-primary uppercase">
              AniManga
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            {navItems.map((item) => (
              <Link key={item.path} href={item.path}>
                <span className={`text-sm font-medium transition-colors hover:text-primary ${location === item.path ? "text-primary" : "text-muted-foreground"}`}>
                  {item.name}
                </span>
              </Link>
            ))}
          </nav>

          <div className="flex-1 flex justify-end">
            <form onSubmit={handleSearch} className="relative w-full max-w-sm hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="search"
                placeholder="Search anime & manga..."
                className="w-full h-10 pl-10 pr-4 rounded-full bg-input/50 border border-border focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </form>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col w-full max-w-7xl mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={location}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="flex-1 flex flex-col"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 glass-nav border-t border-border/50 flex items-center justify-around h-16 px-4 z-50 pb-safe">
        {navItems.map((item) => (
          <Link key={item.path} href={item.path} className="flex flex-col items-center gap-1 w-16">
            <item.icon className={`w-5 h-5 ${location === item.path ? "text-primary" : "text-muted-foreground"}`} />
            <span className={`text-[10px] font-medium ${location === item.path ? "text-primary" : "text-muted-foreground"}`}>
              {item.name}
            </span>
          </Link>
        ))}
        <Link href="/search" className="flex flex-col items-center gap-1 w-16">
          <Search className={`w-5 h-5 ${location.startsWith("/search") ? "text-primary" : "text-muted-foreground"}`} />
          <span className={`text-[10px] font-medium ${location.startsWith("/search") ? "text-primary" : "text-muted-foreground"}`}>
            Search
          </span>
        </Link>
      </nav>
    </div>
  );
}
