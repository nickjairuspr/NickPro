import { useState } from "react";
import { useGetTrendingAnime, useGetPopularAnime } from "@workspace/api-client-react";
import { AnimeCard } from "@/components/shared/AnimeCard";
import { CardSkeleton } from "@/components/shared/Loaders";

export function AnimeBrowse() {
  const [activeTab, setActiveTab] = useState<"trending" | "popular">("trending");
  const { data: trendingData, isLoading: isLoadingTrending } = useGetTrendingAnime({ limit: 24 });
  const { data: popularData, isLoading: isLoadingPopular } = useGetPopularAnime({ limit: 24 });

  const currentData = activeTab === "trending" ? trendingData?.data : popularData?.data;
  const isLoading = activeTab === "trending" ? isLoadingTrending : isLoadingPopular;

  return (
    <div className="p-4 md:p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Anime Catalog</h1>
          <p className="text-muted-foreground">Discover the best anime series and movies.</p>
        </div>
        
        <div className="flex bg-card p-1 rounded-lg border border-border">
          <button 
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === "trending" ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
            onClick={() => setActiveTab("trending")}
          >
            Trending Now
          </button>
          <button 
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === "popular" ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
            onClick={() => setActiveTab("popular")}
          >
            All-Time Popular
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
        {isLoading ? (
          Array(18).fill(0).map((_, i) => <CardSkeleton key={i} />)
        ) : (
          currentData?.map(anime => (
            <AnimeCard key={anime.mal_id} anime={anime} />
          ))
        )}
      </div>
    </div>
  );
}
