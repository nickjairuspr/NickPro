import { useParams, Link } from "wouter";
import {
  useGetAnimeById,
  useGetAnimeEpisodes,
  useGetAnimeCharacters,
  getGetAnimeByIdQueryKey,
  getGetAnimeEpisodesQueryKey,
  getGetAnimeCharactersQueryKey,
} from "@workspace/api-client-react";
import { Star, Play, BookmarkPlus, BookmarkCheck, Users, Calendar, Video, Clock, CheckCircle } from "lucide-react";
import { DetailSkeleton } from "@/components/shared/Loaders";
import { motion } from "framer-motion";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useToast } from "@/components/shared/Toast";
import { useContinueWatching } from "@/hooks/useContinueWatching";

export function AnimeDetail() {
  const { id } = useParams<{ id: string }>();
  const animeId = parseInt(id || "0", 10);

  const { data: anime, isLoading } = useGetAnimeById(animeId, {
    query: { enabled: !!animeId, queryKey: getGetAnimeByIdQueryKey(animeId) },
  });
  const { data: episodesData, isLoading: isLoadingEpisodes } = useGetAnimeEpisodes(animeId, {
    query: { enabled: !!animeId, queryKey: getGetAnimeEpisodesQueryKey(animeId) },
  });
  const { data: charsData } = useGetAnimeCharacters(animeId, {
    query: { enabled: !!animeId, queryKey: getGetAnimeCharactersQueryKey(animeId) },
  });

  const [bookmarks, setBookmarks] = useLocalStorage<Array<{ id: string; contentId: string; contentType: string; title: string; coverImage: string }>>(
    "animanga_bookmarks",
    [],
  );
  const { getProgress } = useContinueWatching();
  const { toast } = useToast();

  const isBookmarked = bookmarks.some((b) => b.contentId === String(animeId) && b.contentType === "anime");
  const continueProgress = getProgress(animeId);

  const toggleBookmark = () => {
    if (isBookmarked) {
      setBookmarks((prev) => prev.filter((b) => !(b.contentId === String(animeId) && b.contentType === "anime")));
      toast("Removed from saved list", "info");
    } else {
      setBookmarks((prev) => [
        ...prev,
        {
          id: `anime-${animeId}`,
          contentId: String(animeId),
          contentType: "anime",
          title: anime?.title_english || anime?.title || "",
          coverImage: anime?.images?.jpg?.image_url || "",
        },
      ]);
      toast("Added to saved list", "success");
    }
  };

  if (isLoading) return <DetailSkeleton />;
  if (!anime) return <div className="p-8 text-center text-muted-foreground">Anime not found.</div>;

  const imageUrl = anime.images?.jpg?.large_image_url || anime.images?.jpg?.image_url;
  const episodes = episodesData?.data || [];
  const firstEpId = episodes[0]?.mal_id ?? 1;
  const watchHref = continueProgress
    ? `/watch/${animeId}/${continueProgress.episodeId}`
    : `/watch/${animeId}/${firstEpId}`;
  const watchLabel = continueProgress
    ? `Continue Ep. ${continueProgress.episodeNumber}`
    : "Watch Now";

  return (
    <div className="w-full pb-16">
      {/* ── Banner ── */}
      <div className="w-full h-[38vh] md:h-[52vh] relative overflow-hidden">
        <img
          src={imageUrl}
          alt={anime.title}
          className="w-full h-full object-cover opacity-25 blur-[2px] scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/75 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/60 via-transparent to-transparent" />
      </div>

      <div className="px-4 md:px-8 max-w-7xl mx-auto w-full -mt-32 md:-mt-48 relative z-10">
        <div className="flex flex-col md:flex-row gap-6 md:gap-8 items-start">
          {/* ── Poster ── */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="w-40 md:w-56 shrink-0 mx-auto md:mx-0"
          >
            <div className="rounded-2xl overflow-hidden border-2 border-primary/20 shadow-2xl glow-green">
              <img src={imageUrl} alt={anime.title} className="w-full aspect-poster object-cover" />
            </div>

            <div className="mt-4 flex flex-col gap-2.5">
              <Link href={watchHref}>
                <button className="w-full flex items-center justify-center gap-2 btn-primary py-3 rounded-xl font-bold text-sm shadow-lg">
                  {continueProgress ? (
                    <><CheckCircle className="w-4 h-4" /> {watchLabel}</>
                  ) : (
                    <><Play className="w-4 h-4 fill-current" /> {watchLabel}</>
                  )}
                </button>
              </Link>
              <button
                onClick={toggleBookmark}
                className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm border transition-all ${
                  isBookmarked
                    ? "bg-primary/10 border-primary/30 text-primary"
                    : "bg-card border-border/60 text-muted-foreground hover:border-primary/30 hover:text-foreground"
                }`}
              >
                {isBookmarked ? (
                  <><BookmarkCheck className="w-4 h-4" /> Saved</>
                ) : (
                  <><BookmarkPlus className="w-4 h-4" /> Save</>
                )}
              </button>
            </div>
          </motion.div>

          {/* ── Info ── */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="flex flex-col flex-1 pt-0 md:pt-20"
          >
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {anime.type && (
                <span className="bg-card border border-border/60 px-2 py-1 rounded-md text-xs font-semibold text-muted-foreground">
                  {anime.type}
                </span>
              )}
              {anime.status && (
                <span className={`px-2 py-1 rounded-md text-xs font-semibold ${
                  anime.status === "Currently Airing"
                    ? "bg-primary/10 border border-primary/25 text-primary"
                    : "text-muted-foreground"
                }`}>
                  {anime.status}
                </span>
              )}
              {anime.year && (
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Calendar className="w-3 h-3" /> {anime.year}
                </span>
              )}
              {anime.score && (
                <span className="flex items-center gap-1 text-yellow-400 font-bold text-xs">
                  <Star className="w-3.5 h-3.5 fill-current" /> {anime.score}
                </span>
              )}
              {anime.episodes && (
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Video className="w-3 h-3" /> {anime.episodes} eps
                </span>
              )}
              {anime.duration && (
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="w-3 h-3" /> {anime.duration}
                </span>
              )}
            </div>

            <h1 className="text-2xl md:text-5xl font-display font-black leading-tight mb-1 text-gradient-green">
              {anime.title_english || anime.title}
            </h1>
            {anime.title_english && anime.title !== anime.title_english && (
              <p className="text-base text-muted-foreground mb-3 font-medium">{anime.title}</p>
            )}

            <div className="flex flex-wrap gap-2 mb-5">
              {anime.genres?.map((g) => (
                <span key={g.mal_id} className="bg-primary/8 text-primary/80 border border-primary/15 px-3 py-1 rounded-full text-xs font-medium">
                  {g.name}
                </span>
              ))}
            </div>

            <div className="glass rounded-2xl p-4 md:p-6">
              <h3 className="text-base font-bold mb-3 text-foreground">Synopsis</h3>
              <p className="text-muted-foreground leading-relaxed text-sm">
                {anime.synopsis || "No synopsis available."}
              </p>
            </div>
          </motion.div>
        </div>

        {/* ── Episodes + Characters ── */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Episodes */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-5 border-b border-border/40 pb-4">
              <h2 className="text-xl font-display font-bold flex items-center gap-2">
                <Video className="w-5 h-5 text-primary" /> Episodes
              </h2>
              <span className="text-sm text-muted-foreground">{episodes.length} total</span>
            </div>

            <div className="space-y-2 max-h-[520px] overflow-y-auto custom-scrollbar pr-1">
              {isLoadingEpisodes ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="h-14 skeleton-green rounded-xl" />
                ))
              ) : episodes.length > 0 ? (
                episodes.map((ep) => (
                  <Link key={ep.mal_id} href={`/watch/${anime.mal_id}/${ep.mal_id}`}>
                    <div className="flex items-center justify-between p-3.5 glass rounded-xl border border-border/40 hover:border-primary/30 hover:bg-primary/4 transition-all cursor-pointer group">
                      <div className="flex items-center gap-4">
                        <div className="text-xl font-black text-muted-foreground group-hover:text-primary transition-colors w-7 text-center">
                          {ep.episode ?? ep.mal_id}
                        </div>
                        <div>
                          <p className="font-semibold text-sm group-hover:text-primary transition-colors line-clamp-1">
                            {ep.title || `Episode ${ep.episode}`}
                          </p>
                          {ep.aired && (
                            <p className="text-xs text-muted-foreground">
                              {new Date(ep.aired).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center group-hover:bg-primary transition-colors shrink-0">
                        <Play className="w-3.5 h-3.5 text-primary group-hover:text-primary-foreground fill-current" />
                      </div>
                    </div>
                  </Link>
                ))
              ) : (
                <div className="text-center p-8 glass rounded-xl border border-border/40 text-muted-foreground text-sm">
                  Episode list not available from API.
                </div>
              )}
            </div>
          </div>

          {/* Characters */}
          <div className="lg:col-span-1">
            <div className="flex items-center mb-5 border-b border-border/40 pb-4">
              <h2 className="text-xl font-display font-bold flex items-center gap-2">
                <Users className="w-5 h-5 text-secondary" /> Characters
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {charsData?.data
                ? charsData.data.slice(0, 10).map((char, i) => (
                    <div key={i} className="flex gap-3 glass border border-border/40 p-2.5 rounded-xl">
                      <img
                        src={char.character?.images?.jpg?.image_url}
                        alt={char.character?.name}
                        className="w-12 h-14 object-cover rounded-lg shrink-0"
                      />
                      <div className="flex flex-col justify-center min-w-0">
                        <p className="font-semibold text-sm truncate">{char.character?.name}</p>
                        <p className="text-xs text-muted-foreground">{char.role}</p>
                      </div>
                    </div>
                  ))
                : Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="h-16 skeleton-green rounded-xl" />
                  ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
