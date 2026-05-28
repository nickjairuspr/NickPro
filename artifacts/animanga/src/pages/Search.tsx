import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useSearchAll } from "@workspace/api-client-react";
import { Search as SearchIcon, Tv, BookOpen, TrendingUp, X } from "lucide-react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";

export function Search() {
  const searchParams = new URLSearchParams(window.location.search);
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [debouncedQuery, setDebouncedQuery] = useState(searchParams.get("q") || "");
  const [filter, setFilter] = useState<"all" | "anime" | "manga">("all");
  const [, setLocation] = useLocation();

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQuery(query);
      if (query.trim()) {
        setLocation(`/search?q=${encodeURIComponent(query.trim())}`, { replace: true });
      }
    }, 420);
    return () => clearTimeout(t);
  }, [query]);

  const { data, isLoading } = useSearchAll(
    { q: debouncedQuery, type: filter },
    { query: { enabled: debouncedQuery.length > 1, queryKey: ["search", debouncedQuery, filter] } },
  );

  const results = data?.data || [];

  const POPULAR_SEARCHES = ["Attack on Titan", "One Piece", "Naruto", "Demon Slayer", "Dragon Ball", "Bleach"];

  return (
    <div className="min-h-screen pb-16">
      {/* ── Search header ── */}
      <div className="sticky top-0 z-30 glass-nav border-b border-border/30 px-4 py-3">
        <div className="max-w-3xl mx-auto">
          <div className="relative flex items-center">
            <SearchIcon className="absolute left-4 w-5 h-5 text-primary pointer-events-none" />
            <input
              type="search"
              autoFocus
              placeholder="Search anime, manga..."
              className="w-full h-12 pl-12 pr-12 rounded-2xl bg-card border border-border/60 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all text-base font-medium"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button
                onClick={() => { setQuery(""); setDebouncedQuery(""); }}
                className="absolute right-4 text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Filter pills */}
          <div className="flex gap-2 mt-3">
            {(["all", "anime", "manga"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-semibold transition-all border ${
                  filter === f
                    ? "bg-primary text-primary-foreground border-primary glow-green-sm"
                    : "bg-card border-border/60 text-muted-foreground hover:border-primary/30 hover:text-foreground"
                }`}
              >
                {f === "anime" && <Tv className="w-3.5 h-3.5" />}
                {f === "manga" && <BookOpen className="w-3.5 h-3.5" />}
                {f === "all" && <TrendingUp className="w-3.5 h-3.5" />}
                {f === "all" ? "All" : f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Popular suggestions when empty */}
        {!debouncedQuery && (
          <div>
            <h2 className="text-sm font-semibold text-muted-foreground mb-3 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" /> POPULAR SEARCHES
            </h2>
            <div className="flex flex-wrap gap-2">
              {POPULAR_SEARCHES.map((s) => (
                <button
                  key={s}
                  onClick={() => setQuery(s)}
                  className="px-4 py-2 rounded-xl glass border border-border/50 text-sm font-medium text-muted-foreground hover:border-primary/40 hover:text-primary transition-all"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Results */}
        <AnimatePresence mode="wait">
          {debouncedQuery.length > 1 && (
            <motion.div
              key={debouncedQuery + filter}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <h2 className="text-base font-semibold text-muted-foreground mb-5">
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-primary animate-ping" />
                    Searching...
                  </span>
                ) : (
                  <>
                    {results.length} results for{" "}
                    <span className="text-foreground">"{debouncedQuery}"</span>
                  </>
                )}
              </h2>

              {isLoading ? (
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-3 md:gap-4">
                  {Array.from({ length: 18 }).map((_, i) => (
                    <div key={i} className="aspect-poster skeleton-green rounded-xl" />
                  ))}
                </div>
              ) : results.length > 0 ? (
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-3 md:gap-4">
                  {results.map((result, i) => (
                    <motion.div
                      key={`${result.contentType}-${result.id}`}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03, duration: 0.25 }}
                    >
                      <Link href={`/${result.contentType}/${result.id}`}>
                        <div className="group relative rounded-xl overflow-hidden bg-card border border-border cursor-pointer card-hover-effect">
                          <div className="aspect-poster w-full relative overflow-hidden">
                            <img
                              src={result.coverImage}
                              alt={result.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-400"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                            <div className="absolute top-1.5 right-1.5">
                              <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded backdrop-blur-sm text-white ${
                                result.contentType === "anime" ? "bg-primary/80" : "bg-secondary/80"
                              }`}>
                                {result.contentType === "anime" ? "AN" : "MG"}
                              </span>
                            </div>
                          </div>
                          <div className="p-2">
                            <p className="text-[11px] font-semibold line-clamp-2 leading-tight group-hover:text-primary transition-colors">
                              {result.title}
                            </p>
                          </div>
                          <div className="absolute inset-0 rounded-xl border border-primary/0 group-hover:border-primary/25 transition-all pointer-events-none" />
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-20 glass rounded-2xl border border-border/40">
                  <SearchIcon className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-30" />
                  <h3 className="text-lg font-bold mb-2">No results found</h3>
                  <p className="text-muted-foreground text-sm">
                    Try different keywords or check the spelling
                  </p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
