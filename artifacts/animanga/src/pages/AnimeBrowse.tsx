import { useState } from "react";
import { useGetTrendingAnime, useGetPopularAnime } from "@workspace/api-client-react";
import { AnimeCard } from "@/components/shared/AnimeCard";
import { CardSkeleton } from "@/components/shared/Loaders";
import { TrendingUp, Trophy } from "lucide-react";
import { motion } from "framer-motion";

export function AnimeBrowse() {
  const [activeTab, setActiveTab] = useState<"trending" | "popular">("trending");
  const { data: trendingData, isLoading: isLoadingTrending } = useGetTrendingAnime({ limit: 24 });
  const { data: popularData, isLoading: isLoadingPopular } = useGetPopularAnime({ limit: 24 });

  const currentData = activeTab === "trending" ? trendingData?.data : popularData?.data;
  const isLoading = activeTab === "trending" ? isLoadingTrending : isLoadingPopular;

  const tabs = [
    { id: "trending" as const, label: "Trending Now", icon: TrendingUp },
    { id: "popular" as const, label: "All-Time Popular", icon: Trophy },
  ];

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto w-full pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-display font-black text-gradient-green mb-1">
            Anime Catalog
          </h1>
          <p className="text-muted-foreground text-sm">
            Discover the best anime series and movies
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex gap-1 glass p-1 rounded-2xl border border-border/40 w-fit">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                activeTab === tab.id
                  ? "bg-primary text-primary-foreground glow-green-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 md:gap-4"
      >
        {isLoading
          ? Array.from({ length: 24 }).map((_, i) => <CardSkeleton key={i} />)
          : currentData?.map((anime, idx) => (
              <AnimeCard key={anime.mal_id} anime={anime} rank={idx + 1} />
            ))}
      </motion.div>
    </div>
  );
}
