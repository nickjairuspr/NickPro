import {
  useGetTrendingAnime,
  useGetPopularManga,
  useGetRecentAnime,
  useGetTrendingManga,
} from "@workspace/api-client-react";
import { AnimeCard } from "@/components/shared/AnimeCard";
import { MangaCard } from "@/components/shared/MangaCard";
import { CardSkeleton, HeroSkeleton } from "@/components/shared/Loaders";
import { Link } from "wouter";
import { Play, Info, ChevronRight, TrendingUp, Flame, Clock, BookOpen } from "lucide-react";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useContinueWatching } from "@/hooks/useContinueWatching";

function SectionHeader({
  title,
  icon: Icon,
  href,
  color = "text-primary",
}: {
  title: string;
  icon: React.ElementType;
  href?: string;
  color?: string;
}) {
  return (
    <div className="flex items-center justify-between mb-5">
      <div className="flex items-center gap-2">
        <Icon className={`w-5 h-5 ${color}`} />
        <h2 className="text-xl md:text-2xl font-display font-bold">{title}</h2>
      </div>
      {href && (
        <Link href={href}>
          <span className="flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors font-medium">
            View all <ChevronRight className="w-4 h-4" />
          </span>
        </Link>
      )}
    </div>
  );
}

export function Home() {
  const { data: trendingAnimeData, isLoading: isLoadingAnime } = useGetTrendingAnime({ limit: 12 });
  const { data: popularMangaData, isLoading: isLoadingManga } = useGetPopularManga({ limit: 12 });
  const { data: recentAnimeData, isLoading: isLoadingRecentAnime } = useGetRecentAnime({ limit: 12 });
  const { data: trendingMangaData, isLoading: isLoadingTrendingManga } = useGetTrendingManga({ limit: 8 });

  const [heroIdx, setHeroIdx] = useState(0);
  const { items: continueWatching } = useContinueWatching();

  const trendingAnime = trendingAnimeData?.data || [];
  const heroAnime = trendingAnime[heroIdx];
  const carouselAnime = trendingAnime.slice(0, 12);
  const popularManga = popularMangaData?.data || [];
  const recentAnime = recentAnimeData?.data || [];
  const trendingManga = trendingMangaData?.data || [];

  useEffect(() => {
    if (trendingAnime.length < 2) return;
    const id = setInterval(() => {
      setHeroIdx((i) => (i + 1) % Math.min(5, trendingAnime.length));
    }, 6000);
    return () => clearInterval(id);
  }, [trendingAnime.length]);

  return (
    <div className="pb-12">
      {/* ── Hero banner ── */}
      {isLoadingAnime ? (
        <HeroSkeleton />
      ) : heroAnime ? (
        <div className="relative w-full h-[62vh] md:h-[88vh] overflow-hidden">
          {/* Ambient orb — adds cinematic color bloom on top of bg */}
          <div
            className="ambient-orb w-[600px] h-[400px] top-1/2 left-1/4 -translate-x-1/2 -translate-y-1/2 opacity-20"
            style={{ background: "radial-gradient(ellipse, rgba(0,230,118,1) 0%, transparent 70%)" }}
          />
          <div
            className="ambient-orb w-[400px] h-[300px] top-1/3 right-0 opacity-10"
            style={{ background: "radial-gradient(ellipse, rgba(0,180,216,1) 0%, transparent 70%)" }}
          />

          {/* Background image */}
          <motion.div
            key={heroIdx}
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: [0.25, 0.1, 0.25, 1] }}
            className="absolute inset-0"
          >
            <img
              src={heroAnime.images?.jpg?.large_image_url || heroAnime.images?.jpg?.image_url}
              alt={heroAnime.title}
              className="w-full h-full object-cover"
            />
            {/* Multi-layer cinematic gradients */}
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-background/10" />
            <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/30 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-transparent to-transparent" />
          </motion.div>

          {/* Content */}
          <div className="absolute bottom-0 left-0 right-0 p-5 md:p-14">
            <motion.div
              key={`content-${heroIdx}`}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="max-w-2xl"
            >
              <div className="flex items-center gap-2 mb-3">
                <span className="flex items-center gap-1.5 bg-primary text-primary-foreground text-xs font-bold px-2.5 py-1 rounded-md glow-green-sm">
                  <TrendingUp className="w-3 h-3" /> #{heroIdx + 1} TRENDING
                </span>
                {heroAnime.type && (
                  <span className="glass border border-white/20 text-white text-xs px-2.5 py-1 rounded-md font-medium">
                    {heroAnime.type}
                  </span>
                )}
                {heroAnime.score && (
                  <span className="glass border border-yellow-400/20 text-yellow-400 text-xs px-2.5 py-1 rounded-md font-bold">
                    ★ {heroAnime.score}
                  </span>
                )}
              </div>

              <h1 className="text-3xl md:text-6xl font-display font-black text-white leading-none md:leading-tight mb-3 text-glow-green">
                {heroAnime.title_english || heroAnime.title}
              </h1>

              {heroAnime.genres && heroAnime.genres.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {heroAnime.genres.slice(0, 4).map((g) => (
                    <span key={g.mal_id} className="text-xs text-primary/80 bg-primary/8 border border-primary/20 px-2.5 py-1 rounded-full font-medium">
                      {g.name}
                    </span>
                  ))}
                </div>
              )}

              <p className="text-gray-300 text-sm md:text-base line-clamp-3 mb-6 max-w-xl">
                {heroAnime.synopsis}
              </p>

              <div className="flex items-center gap-3 flex-wrap">
                <Link href={`/watch/${heroAnime.mal_id}/1`}>
                  <button className="flex items-center gap-2 btn-primary px-6 py-3 rounded-xl font-bold text-sm shadow-lg">
                    <Play className="w-4 h-4 fill-current" /> Watch Now
                  </button>
                </Link>
                <Link href={`/anime/${heroAnime.mal_id}`}>
                  <button className="flex items-center gap-2 glass border border-white/20 hover:border-primary/40 text-white px-5 py-3 rounded-xl font-bold text-sm transition-all">
                    <Info className="w-4 h-4" /> Details
                  </button>
                </Link>
              </div>
            </motion.div>

            {/* Dot indicators */}
            <div className="flex items-center gap-2 mt-6">
              {Array.from({ length: Math.min(5, trendingAnime.length) }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setHeroIdx(i)}
                  className={`transition-all rounded-full ${
                    i === heroIdx
                      ? "w-6 h-1.5 bg-primary glow-green-sm"
                      : "w-1.5 h-1.5 bg-white/25 hover:bg-white/50"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      ) : null}

      <div className="px-4 md:px-8 max-w-7xl mx-auto mt-10 flex flex-col gap-14">
        {/* ── Continue watching ── */}
        {continueWatching.length > 0 && (
          <section>
            <SectionHeader title="Continue Watching" icon={Clock} color="text-secondary" />
            <div className="flex gap-3 overflow-x-auto pb-3 no-scrollbar snap-x">
              {continueWatching.slice(0, 8).map((item) => (
                <Link key={item.animeId} href={`/watch/${item.animeId}/${item.episodeId}`}>
                  <motion.div
                    whileHover={{ y: -3 }}
                    className="shrink-0 w-36 snap-start"
                  >
                    <div className="relative rounded-xl overflow-hidden aspect-poster bg-card border border-border group cursor-pointer">
                      {item.coverImage && (
                        <img
                          src={item.coverImage}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent" />
                      <div className="absolute bottom-0 left-0 right-0 p-2">
                        <p className="text-[10px] text-primary font-bold">Ep. {item.episodeNumber}</p>
                        <p className="text-[10px] text-white/80 truncate">{item.title}</p>
                      </div>
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="w-10 h-10 rounded-full bg-primary/90 flex items-center justify-center glow-green-sm">
                          <Play className="w-5 h-5 text-primary-foreground fill-current ml-0.5" />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* ── Trending anime carousel ── */}
        <section>
          <SectionHeader title="Trending Anime" icon={TrendingUp} href="/anime" />
          <div className="flex gap-3 md:gap-4 overflow-x-auto pb-3 no-scrollbar snap-x">
            {isLoadingAnime
              ? Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="shrink-0 w-36 md:w-44 snap-start">
                    <CardSkeleton />
                  </div>
                ))
              : carouselAnime.map((anime, idx) => (
                  <div key={anime.mal_id} className="shrink-0 w-36 md:w-44 snap-start">
                    <AnimeCard anime={anime} rank={idx + 1} />
                  </div>
                ))}
          </div>
        </section>

        {/* ── Trending Manga ── */}
        <section>
          <SectionHeader title="Trending Manga" icon={Flame} href="/manga" color="text-secondary" />
          <div className="flex gap-3 md:gap-4 overflow-x-auto pb-3 no-scrollbar snap-x">
            {isLoadingTrendingManga
              ? Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="shrink-0 w-36 md:w-44 snap-start">
                    <CardSkeleton />
                  </div>
                ))
              : trendingManga.map((manga, idx) => (
                  <div key={manga.id} className="shrink-0 w-36 md:w-44 snap-start">
                    <MangaCard manga={manga} rank={idx + 1} />
                  </div>
                ))}
          </div>
        </section>

        {/* ── Popular Manga grid ── */}
        <section>
          <SectionHeader title="Popular Manga" icon={BookOpen} href="/manga" color="text-accent" />
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 md:gap-4">
            {isLoadingManga
              ? Array.from({ length: 12 }).map((_, i) => <CardSkeleton key={i} />)
              : popularManga.map((manga) => <MangaCard key={manga.id} manga={manga} />)}
          </div>
        </section>

        {/* ── Recently updated anime grid ── */}
        <section>
          <SectionHeader title="Recently Updated" icon={Clock} color="text-muted-foreground" />
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 md:gap-4">
            {isLoadingRecentAnime
              ? Array.from({ length: 12 }).map((_, i) => <CardSkeleton key={i} />)
              : recentAnime.map((anime) => <AnimeCard key={anime.mal_id} anime={anime} />)}
          </div>
        </section>
      </div>
    </div>
  );
}
