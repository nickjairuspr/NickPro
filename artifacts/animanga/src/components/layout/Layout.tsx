import { Link, useLocation } from "wouter";
import { Search, Home, Tv, BookOpen, Bookmark, Menu, X, TrendingUp } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (searchOpen) setTimeout(() => searchRef.current?.focus(), 50);
  }, [searchOpen]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery("");
    }
  };

  const isWatch = location.startsWith("/watch/");
  const isRead = location.startsWith("/read/");
  const isImmersive = isWatch || isRead;

  const navLinks = [
    { href: "/", label: "Home", icon: Home },
    { href: "/anime", label: "Anime", icon: Tv },
    { href: "/manga", label: "Manga", icon: BookOpen },
    { href: "/search", label: "Search", icon: Search },
    { href: "/bookmarks", label: "Saved", icon: Bookmark },
  ];

  const isActive = (href: string) =>
    href === "/" ? location === "/" : location.startsWith(href);

  if (isImmersive) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground pb-16 md:pb-0">
      {/* ── Navbar ── */}
      <header
        className={`sticky top-0 z-50 h-14 md:h-16 transition-all duration-300 ${
          scrolled ? "glass-nav shadow-lg" : "bg-transparent"
        }`}
      >
        <div className="flex items-center gap-6 w-full max-w-7xl mx-auto h-full px-4 md:px-6">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0 group">
            <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center glow-green-sm">
              <TrendingUp className="w-4 h-4 text-primary-foreground" strokeWidth={2.5} />
            </div>
            <span className="text-xl font-display font-black tracking-tight text-gradient-green uppercase">
              AniManga
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1 flex-1">
            {navLinks.slice(0, 4).map((item) => (
              <Link key={item.href} href={item.href}>
                <span
                  className={`relative px-3 py-1.5 text-sm font-medium rounded-lg transition-all duration-200 flex items-center gap-1.5 ${
                    isActive(item.href)
                      ? "text-primary bg-primary/8"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                  }`}
                >
                  {isActive(item.href) && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-lg bg-primary/10 border border-primary/20"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
                    />
                  )}
                  <item.icon className="w-3.5 h-3.5 relative z-10" />
                  <span className="relative z-10">{item.label}</span>
                </span>
              </Link>
            ))}
          </nav>

          {/* Desktop search */}
          <div className="hidden md:flex items-center gap-3 ml-auto">
            <AnimatePresence>
              {searchOpen ? (
                <motion.form
                  key="search-form"
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 280, opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={{ type: "spring", damping: 25, stiffness: 300 }}
                  onSubmit={handleSearch}
                  className="relative overflow-hidden"
                >
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary" />
                  <input
                    ref={searchRef}
                    type="search"
                    placeholder="Search anime & manga..."
                    className="w-full h-9 pl-9 pr-8 rounded-lg bg-card border border-primary/30 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all text-sm"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setSearchOpen(false)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </motion.form>
              ) : (
                <button
                  key="search-btn"
                  onClick={() => setSearchOpen(true)}
                  className="w-9 h-9 rounded-lg bg-card border border-border hover:border-primary/40 flex items-center justify-center transition-all"
                >
                  <Search className="w-4 h-4 text-muted-foreground" />
                </button>
              )}
            </AnimatePresence>

            <Link href="/bookmarks">
              <button
                className={`w-9 h-9 rounded-lg bg-card border flex items-center justify-center transition-all ${
                  isActive("/bookmarks")
                    ? "border-primary/40 text-primary"
                    : "border-border hover:border-primary/30 text-muted-foreground hover:text-foreground"
                }`}
              >
                <Bookmark className="w-4 h-4" />
              </button>
            </Link>
          </div>

          {/* Mobile: search + hamburger */}
          <div className="flex items-center gap-2 ml-auto md:hidden">
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="w-9 h-9 rounded-lg glass border border-border/60 flex items-center justify-center"
            >
              <Search className="w-4 h-4 text-muted-foreground" />
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="w-9 h-9 rounded-lg glass border border-border/60 flex items-center justify-center"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile search bar */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden overflow-hidden px-4 pb-3 border-t border-border/30 bg-background/90"
            >
              <form onSubmit={handleSearch} className="relative pt-3">
                <Search className="absolute left-3 top-1/2 mt-1.5 -translate-y-1/2 w-4 h-4 text-primary" />
                <input
                  type="search"
                  autoFocus
                  placeholder="Search anime & manga..."
                  className="w-full h-10 pl-10 pr-4 rounded-xl bg-card border border-primary/30 focus:outline-none focus:border-primary text-sm"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile dropdown menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden overflow-hidden glass-nav border-t border-border/30"
            >
              <nav className="flex flex-col p-3 gap-1">
                {navLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <span
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                        isActive(item.href)
                          ? "bg-primary/10 text-primary border border-primary/20"
                          : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                      }`}
                    >
                      <item.icon className="w-4 h-4" />
                      {item.label}
                    </span>
                  </Link>
                ))}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ── Main content ── */}
      <main className="flex-1 flex flex-col w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={location}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="flex-1 flex flex-col"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* ── Mobile bottom tab bar ── */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 glass border-t border-border/40 flex items-center justify-around h-16 z-50 safe-area-bottom">
        {navLinks.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex flex-col items-center gap-1 px-3 py-1 min-w-[48px]"
          >
            <div
              className={`relative flex flex-col items-center gap-1 transition-all duration-200 ${
                isActive(item.href) ? "text-primary" : "text-muted-foreground"
              }`}
            >
              {isActive(item.href) && (
                <motion.div
                  layoutId="tab-indicator"
                  className="absolute -top-1 w-5 h-0.5 rounded-full bg-primary"
                  transition={{ type: "spring", bounce: 0.3, duration: 0.35 }}
                />
              )}
              <item.icon className={`w-5 h-5 transition-all ${isActive(item.href) ? "scale-110" : ""}`} />
              <span className="text-[10px] font-semibold">{item.label}</span>
            </div>
          </Link>
        ))}
      </nav>
    </div>
  );
}
