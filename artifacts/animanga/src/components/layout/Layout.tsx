import { Link, useLocation } from "wouter";
import { Search, Home, Tv, BookOpen, Bookmark, Menu, X } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

function NickProLogo({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const sizes = {
    sm: { wrapper: "w-6 h-6 rounded-md", icon: "text-[11px]", text: "text-lg" },
    md: { wrapper: "w-8 h-8 rounded-xl", icon: "text-sm", text: "text-xl" },
    lg: { wrapper: "w-10 h-10 rounded-xl", icon: "text-base", text: "text-2xl" },
  };
  const s = sizes[size];

  return (
    <div className="flex items-center gap-2.5 group">
      {/* Icon mark */}
      <div
        className={`${s.wrapper} shrink-0 flex items-center justify-center bg-primary relative overflow-hidden`}
        style={{ boxShadow: "0 0 12px rgba(0,230,118,0.45), 0 0 28px rgba(0,230,118,0.15)" }}
      >
        <span
          className={`${s.icon} font-black font-display text-primary-foreground relative z-10 leading-none`}
          style={{ letterSpacing: "-0.5px" }}
        >
          N
        </span>
        {/* animated shimmer on hover */}
        <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/20 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 -translate-x-full group-hover:translate-x-full transform" />
      </div>

      {/* Wordmark */}
      <span className={`font-display font-black ${s.text} leading-none tracking-tight`}>
        <span className="text-foreground">Nick</span>
        <span
          className="text-primary"
          style={{ textShadow: "0 0 20px rgba(0,230,118,0.5)" }}
        >
          Pro
        </span>
      </span>
    </div>
  );
}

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
    setMobileMenuOpen(false);
    setSearchOpen(false);
  }, [location]);

  useEffect(() => {
    if (searchOpen) setTimeout(() => searchRef.current?.focus(), 60);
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
  if (isWatch || isRead) return <>{children}</>;

  const navLinks = [
    { href: "/", label: "Home", icon: Home },
    { href: "/anime", label: "Anime", icon: Tv },
    { href: "/manga", label: "Manga", icon: BookOpen },
    { href: "/search", label: "Search", icon: Search },
    { href: "/bookmarks", label: "Saved", icon: Bookmark },
  ];

  const isActive = (href: string) =>
    href === "/" ? location === "/" : location.startsWith(href);

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground pb-16 md:pb-0">
      {/* ── Navbar ── */}
      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled
            ? "glass-nav shadow-[0_2px_24px_rgba(0,0,0,0.5)]"
            : "bg-transparent"
        }`}
      >
        <div className="flex items-center gap-6 w-full max-w-7xl mx-auto h-14 md:h-16 px-4 md:px-6">
          {/* Logo */}
          <Link href="/" className="shrink-0">
            <NickProLogo size="md" />
          </Link>

          {/* Desktop nav links */}
          <nav className="hidden md:flex items-center gap-0.5 flex-1">
            {navLinks.slice(0, 4).map((item) => (
              <Link key={item.href} href={item.href}>
                <span
                  className={`relative px-3.5 py-2 text-[13px] font-semibold rounded-xl transition-all duration-200 flex items-center gap-1.5 ${
                    isActive(item.href)
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-white/3"
                  }`}
                >
                  {isActive(item.href) && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-xl bg-primary/8 border border-primary/18"
                      transition={{ type: "spring", bounce: 0.15, duration: 0.4 }}
                    />
                  )}
                  <item.icon className="w-3.5 h-3.5 relative z-10" />
                  <span className="relative z-10">{item.label}</span>
                </span>
              </Link>
            ))}
          </nav>

          {/* Desktop right actions */}
          <div className="hidden md:flex items-center gap-2 ml-auto">
            <AnimatePresence mode="wait">
              {searchOpen ? (
                <motion.form
                  key="sf"
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 260, opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={{ type: "spring", damping: 22, stiffness: 280 }}
                  onSubmit={handleSearch}
                  className="relative overflow-hidden"
                >
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-primary" />
                  <input
                    ref={searchRef}
                    type="search"
                    placeholder="Search anime & manga..."
                    className="w-full h-9 pl-9 pr-8 rounded-xl bg-card border border-primary/25 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 text-sm transition-all"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setSearchOpen(false)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </motion.form>
              ) : (
                <button
                  key="sb"
                  onClick={() => setSearchOpen(true)}
                  className="w-9 h-9 rounded-xl bg-card border border-border hover:border-primary/30 flex items-center justify-center transition-all text-muted-foreground hover:text-primary"
                >
                  <Search className="w-4 h-4" />
                </button>
              )}
            </AnimatePresence>

            <Link href="/bookmarks">
              <button
                className={`w-9 h-9 rounded-xl bg-card border flex items-center justify-center transition-all ${
                  isActive("/bookmarks")
                    ? "border-primary/35 text-primary"
                    : "border-border hover:border-primary/25 text-muted-foreground hover:text-foreground"
                }`}
              >
                <Bookmark className="w-4 h-4" />
              </button>
            </Link>
          </div>

          {/* Mobile actions */}
          <div className="flex items-center gap-2 ml-auto md:hidden">
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="w-9 h-9 rounded-xl glass border border-border/50 flex items-center justify-center text-muted-foreground"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="w-9 h-9 rounded-xl glass border border-border/50 flex items-center justify-center"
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
              className="md:hidden overflow-hidden px-4 pb-3 border-t border-border/20 bg-background/90 backdrop-blur-xl"
            >
              <form onSubmit={handleSearch} className="relative pt-3">
                <Search className="absolute left-3.5 top-1/2 mt-1.5 -translate-y-1/2 w-4 h-4 text-primary" />
                <input
                  type="search"
                  autoFocus
                  placeholder="Search anime & manga..."
                  className="w-full h-11 pl-10 pr-4 rounded-2xl bg-card border border-primary/25 focus:outline-none focus:border-primary text-sm"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile menu dropdown */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden overflow-hidden border-t border-border/20 bg-background/95 backdrop-blur-xl"
            >
              <nav className="flex flex-col p-3 gap-1">
                {navLinks.map((item) => (
                  <Link key={item.href} href={item.href}>
                    <span
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                        isActive(item.href)
                          ? "bg-primary/10 text-primary border border-primary/18"
                          : "text-muted-foreground hover:bg-white/3 hover:text-foreground"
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

      {/* ── Main ── */}
      <main className="flex-1 flex flex-col w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={location}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
            className="flex-1 flex flex-col"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* ── Mobile bottom tab bar ── */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-border/30 bg-[rgba(6,12,8,0.92)] backdrop-blur-xl flex items-center h-16">
        {navLinks.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex-1 flex flex-col items-center justify-center gap-1 relative h-full"
          >
            <div
              className={`flex flex-col items-center gap-1 transition-all duration-200 ${
                isActive(item.href) ? "text-primary" : "text-muted-foreground"
              }`}
            >
              {isActive(item.href) && (
                <motion.div
                  layoutId="tab-dot"
                  className="absolute top-0 inset-x-1/4 h-[2px] rounded-b-full"
                  style={{ background: "linear-gradient(90deg, #00e676, #00b4d8)" }}
                  transition={{ type: "spring", bounce: 0.2, duration: 0.35 }}
                />
              )}
              <item.icon
                className={`w-[19px] h-[19px] transition-transform duration-200 ${
                  isActive(item.href) ? "scale-110" : ""
                }`}
              />
              <span
                className="text-[10px] font-bold leading-none"
                style={
                  isActive(item.href)
                    ? { textShadow: "0 0 12px rgba(0,230,118,0.5)" }
                    : {}
                }
              >
                {item.label}
              </span>
            </div>
          </Link>
        ))}
      </nav>
    </div>
  );
}
