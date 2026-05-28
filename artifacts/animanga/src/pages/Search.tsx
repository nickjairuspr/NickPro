import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useSearchAll } from "@workspace/api-client-react";
import { Search as SearchIcon, Tv, BookOpen } from "lucide-react";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";

export function Search() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const initialQuery = searchParams.get("q") || "";
  
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [filter, setFilter] = useState<"all" | "anime" | "manga">("all");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 500);
    return () => clearTimeout(timer);
  }, [query]);

  // Use hook only if we have a query
  const { data, isLoading } = useSearchAll(
    { q: debouncedQuery, type: filter },
    { query: { enabled: debouncedQuery.length > 2 } }
  );

  const results = data?.data || [];

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto w-full">
      <div className="max-w-2xl mx-auto text-center mb-12 pt-8">
        <h1 className="text-4xl font-black mb-6">Search Catalog</h1>
        
        <div className="relative">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-muted-foreground" />
          <input
            type="search"
            autoFocus
            placeholder="Search anime, manga, characters..."
            className="w-full h-14 pl-14 pr-6 rounded-full bg-card border-2 border-border focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-lg shadow-lg"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="flex justify-center gap-2 mt-6">
          <button 
            onClick={() => setFilter("all")}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors border ${filter === "all" ? "bg-primary text-white border-primary" : "bg-card text-foreground border-border hover:bg-muted"}`}
          >
            All Results
          </button>
          <button 
            onClick={() => setFilter("anime")}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors border flex items-center gap-2 ${filter === "anime" ? "bg-primary text-white border-primary" : "bg-card text-foreground border-border hover:bg-muted"}`}
          >
            <Tv className="w-4 h-4" /> Anime
          </button>
          <button 
            onClick={() => setFilter("manga")}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors border flex items-center gap-2 ${filter === "manga" ? "bg-accent text-white border-accent" : "bg-card text-foreground border-border hover:bg-muted"}`}
          >
            <BookOpen className="w-4 h-4" /> Manga
          </button>
        </div>
      </div>

      {debouncedQuery.length > 2 && (
        <div>
          <h2 className="text-xl font-bold mb-6 border-b border-border pb-4">
            Results for "{debouncedQuery}"
          </h2>

          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {Array(12).fill(0).map((_, i) => (
                <Skeleton key={i} className="aspect-[2/3] w-full rounded-xl" />
              ))}
            </div>
          ) : results.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {results.map(result => (
                <Link key={`${result.contentType}-${result.id}`} href={`/${result.contentType}/${result.id}`}>
                  <div className="group relative rounded-xl overflow-hidden bg-card border border-border cursor-pointer flex flex-col h-full hover:border-primary/50 transition-colors">
                    <div className="aspect-[2/3] w-full relative">
                      <img 
                        src={result.coverImage} 
                        alt={result.title} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md px-2 py-1 rounded-md text-[10px] font-bold uppercase text-white border border-white/10">
                        {result.contentType}
                      </div>
                    </div>
                    <div className="p-3">
                      <h3 className="font-semibold text-sm line-clamp-2">{result.title}</h3>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center p-12 bg-card border border-border rounded-xl">
              <SearchIcon className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-bold">No results found</h3>
              <p className="text-muted-foreground mt-2">Try adjusting your search terms</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
