import { useGetTrendingAnime, useGetPopularManga, useGetRecentAnime, useGetRecentManga } from "@workspace/api-client-react";
import { AnimeCard } from "@/components/shared/AnimeCard";
import { MangaCard } from "@/components/shared/MangaCard";
import { CardSkeleton, HeroSkeleton } from "@/components/shared/Loaders";
import { Link } from "wouter";
import { Play, Info } from "lucide-react";
import { motion } from "framer-motion";

export function Home() {
  const { data: trendingAnimeData, isLoading: isLoadingAnime } = useGetTrendingAnime({ limit: 10 });
  const { data: popularMangaData, isLoading: isLoadingManga } = useGetPopularManga({ limit: 10 });
  const { data: recentAnimeData, isLoading: isLoadingRecentAnime } = useGetRecentAnime({ limit: 10 });
  
  const heroAnime = trendingAnimeData?.data?.[0];
  const trendingAnime = trendingAnimeData?.data?.slice(1) || [];
  const popularManga = popularMangaData?.data || [];
  const recentAnime = recentAnimeData?.data || [];

  return (
    <div className="pb-12">
      {/* Hero Section */}
      {isLoadingAnime ? (
        <HeroSkeleton />
      ) : heroAnime ? (
        <div className="relative w-full h-[60vh] md:h-[80vh] md:rounded-b-[3rem] overflow-hidden bg-background border-b border-border/50 shadow-2xl">
          <div className="absolute inset-0">
            <img 
              src={heroAnime.images.jpg.large_image_url || heroAnime.images.jpg.image_url} 
              alt={heroAnime.title}
              className="w-full h-full object-cover opacity-60 mix-blend-overlay"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-background via-background/40 to-transparent" />
          </div>
          
          <div className="absolute bottom-0 left-0 p-6 md:p-16 w-full md:w-2/3 flex flex-col gap-4">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <div className="flex gap-2 items-center mb-2">
                <span className="bg-primary text-white text-xs font-bold px-2 py-1 rounded-sm">#1 TRENDING</span>
                {heroAnime.type && <span className="bg-white/10 backdrop-blur-md text-white text-xs px-2 py-1 rounded-sm border border-white/20">{heroAnime.type}</span>}
              </div>
              <h1 className="text-4xl md:text-6xl font-black text-white leading-tight mb-2">
                {heroAnime.title_english || heroAnime.title}
              </h1>
              <p className="text-gray-300 text-sm md:text-base line-clamp-3 max-w-2xl mb-6">
                {heroAnime.synopsis}
              </p>
              
              <div className="flex items-center gap-4">
                <Link href={`/anime/${heroAnime.mal_id}`}>
                  <button className="flex items-center gap-2 bg-gradient-primary hover:opacity-90 text-white px-6 py-3 rounded-full font-bold transition-all shadow-[0_0_20px_rgba(138,43,226,0.4)]">
                    <Info className="w-5 h-5" />
                    Details
                  </button>
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      ) : null}

      <div className="px-4 md:px-8 mt-12 flex flex-col gap-12">
        {/* Trending Anime Carousel */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Trending Anime</h2>
            <Link href="/anime"><span className="text-primary text-sm font-medium hover:underline cursor-pointer">View All</span></Link>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-4 snap-x no-scrollbar">
            {isLoadingAnime ? (
              Array(5).fill(0).map((_, i) => <div key={i} className="min-w-[140px] md:min-w-[200px] snap-start"><CardSkeleton /></div>)
            ) : (
              trendingAnime.map(anime => (
                <div key={anime.mal_id} className="min-w-[140px] md:min-w-[200px] snap-start">
                  <AnimeCard anime={anime} />
                </div>
              ))
            )}
          </div>
        </section>

        {/* Popular Manga Carousel */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Popular Manga</h2>
            <Link href="/manga"><span className="text-primary text-sm font-medium hover:underline cursor-pointer">View All</span></Link>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-4 snap-x no-scrollbar">
            {isLoadingManga ? (
              Array(5).fill(0).map((_, i) => <div key={i} className="min-w-[140px] md:min-w-[200px] snap-start"><CardSkeleton /></div>)
            ) : (
              popularManga.map(manga => (
                <div key={manga.id} className="min-w-[140px] md:min-w-[200px] snap-start">
                  <MangaCard manga={manga} />
                </div>
              ))
            )}
          </div>
        </section>

        {/* Recently Updated Anime */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Recently Updated Anime</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {isLoadingRecentAnime ? (
              Array(6).fill(0).map((_, i) => <CardSkeleton key={i} />)
            ) : (
              recentAnime.map(anime => (
                <AnimeCard key={anime.mal_id} anime={anime} />
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
