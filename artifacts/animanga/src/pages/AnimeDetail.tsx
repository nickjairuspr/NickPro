import { useParams, Link } from "wouter";
import { 
  useGetAnimeById, 
  useGetAnimeEpisodes, 
  useGetAnimeCharacters,
  getGetAnimeByIdQueryKey,
  getGetAnimeEpisodesQueryKey,
  getGetAnimeCharactersQueryKey
} from "@workspace/api-client-react";
import { Star, Play, Bookmark as BookmarkIcon, Users, Calendar, Video, Clock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export function AnimeDetail() {
  const { id } = useParams<{ id: string }>();
  const animeId = parseInt(id || "0", 10);
  
  const { data: anime, isLoading } = useGetAnimeById(animeId, { 
    query: { enabled: !!animeId, queryKey: getGetAnimeByIdQueryKey(animeId) } 
  });
  
  const { data: episodesData, isLoading: isLoadingEpisodes } = useGetAnimeEpisodes(animeId, { 
    query: { enabled: !!animeId, queryKey: getGetAnimeEpisodesQueryKey(animeId) } 
  });
  
  const { data: charsData, isLoading: isLoadingChars } = useGetAnimeCharacters(animeId, { 
    query: { enabled: !!animeId, queryKey: getGetAnimeCharactersQueryKey(animeId) } 
  });

  if (isLoading) {
    return (
      <div className="w-full flex flex-col">
        <Skeleton className="w-full h-[40vh] md:h-[60vh] rounded-none" />
        <div className="p-4 md:p-8 max-w-7xl mx-auto w-full -mt-20 relative z-10 flex flex-col md:flex-row gap-8">
          <Skeleton className="w-48 h-72 md:w-64 md:h-96 rounded-xl flex-shrink-0" />
          <div className="flex flex-col gap-4 w-full pt-16 md:pt-24">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!anime) return <div className="p-8 text-center">Anime not found</div>;

  const imageUrl = anime.images?.jpg?.large_image_url || anime.images?.jpg?.image_url;
  // Use a generic background if API doesn't provide one
  const bgImage = anime.background || imageUrl;

  return (
    <div className="w-full pb-16">
      {/* Banner */}
      <div className="w-full h-[40vh] md:h-[50vh] relative overflow-hidden">
        <img 
          src={bgImage} 
          alt={anime.title} 
          className="w-full h-full object-cover opacity-30 blur-sm"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
      </div>

      <div className="px-4 md:px-8 max-w-7xl mx-auto w-full -mt-32 md:-mt-48 relative z-10">
        <div className="flex flex-col md:flex-row gap-6 md:gap-8">
          {/* Poster */}
          <div className="w-48 md:w-64 flex-shrink-0 mx-auto md:mx-0">
            <img 
              src={imageUrl} 
              alt={anime.title} 
              className="w-full rounded-xl shadow-2xl border-4 border-background"
            />
            
            <div className="mt-4 flex flex-col gap-2">
              <Link href={`/watch/${anime.mal_id}/1`}>
                <button className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white py-3 rounded-lg font-bold transition-colors">
                  <Play className="w-5 h-5 fill-current" /> Watch Now
                </button>
              </Link>
              <button className="w-full flex items-center justify-center gap-2 bg-card hover:bg-muted border border-border text-foreground py-3 rounded-lg font-bold transition-colors">
                <BookmarkIcon className="w-5 h-5" /> Save to List
              </button>
            </div>
          </div>

          {/* Info */}
          <div className="flex flex-col flex-1 pt-4 md:pt-16">
            <div className="flex flex-wrap items-center gap-3 mb-2 text-sm text-muted-foreground">
              {anime.type && <span className="bg-card px-2 py-1 rounded-md border border-border">{anime.type}</span>}
              {anime.status && <span className="text-secondary">{anime.status}</span>}
              {anime.year && <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {anime.year}</span>}
              {anime.score && <span className="flex items-center gap-1 text-yellow-400 font-bold"><Star className="w-4 h-4 fill-current" /> {anime.score}</span>}
              {anime.episodes && <span className="flex items-center gap-1"><Video className="w-4 h-4" /> {anime.episodes} EPS</span>}
              {anime.duration && <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {anime.duration}</span>}
            </div>

            <h1 className="text-3xl md:text-5xl font-black mb-2 leading-tight">
              {anime.title_english || anime.title}
            </h1>
            
            {anime.title_english && anime.title !== anime.title_english && (
              <h2 className="text-lg text-muted-foreground mb-4 font-medium">
                {anime.title}
              </h2>
            )}

            <div className="flex flex-wrap gap-2 mb-6">
              {anime.genres?.map(g => (
                <span key={g.mal_id} className="bg-secondary/10 text-secondary border border-secondary/20 px-3 py-1 rounded-full text-sm font-medium">
                  {g.name}
                </span>
              ))}
            </div>

            <div className="bg-card/50 p-4 md:p-6 rounded-xl border border-border">
              <h3 className="text-xl font-bold mb-3">Synopsis</h3>
              <p className="text-gray-300 leading-relaxed text-sm md:text-base">
                {anime.synopsis || "No synopsis available."}
              </p>
            </div>
          </div>
        </div>

        {/* Content Tabs */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6 border-b border-border pb-4">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Video className="w-6 h-6 text-primary" /> 
                Episodes
              </h2>
              <span className="text-muted-foreground">{episodesData?.data?.length || 0} Total</span>
            </div>
            
            <div className="space-y-2 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
              {isLoadingEpisodes ? (
                Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-lg" />)
              ) : episodesData?.data && episodesData.data.length > 0 ? (
                episodesData.data.map(ep => (
                  <Link key={ep.mal_id} href={`/watch/${anime.mal_id}/${ep.mal_id}`}>
                    <div className="flex items-center justify-between p-4 bg-card border border-border rounded-lg hover:border-primary/50 transition-colors cursor-pointer group">
                      <div className="flex items-center gap-4">
                        <div className="text-xl font-black text-muted-foreground group-hover:text-primary transition-colors w-8 text-center">
                          {ep.episode || ep.mal_id}
                        </div>
                        <div>
                          <h4 className="font-semibold group-hover:text-primary transition-colors line-clamp-1">
                            {ep.title || `Episode ${ep.episode}`}
                          </h4>
                          {ep.aired && <p className="text-xs text-muted-foreground">{new Date(ep.aired).toLocaleDateString()}</p>}
                        </div>
                      </div>
                      <button className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary transition-colors">
                        <Play className="w-4 h-4 text-primary group-hover:text-white fill-current" />
                      </button>
                    </div>
                  </Link>
                ))
              ) : (
                <div className="text-center p-8 bg-card border border-border rounded-lg text-muted-foreground">
                  No episodes found.
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="flex items-center mb-6 border-b border-border pb-4">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Users className="w-6 h-6 text-secondary" /> 
                Characters
              </h2>
            </div>
            
            <div className="grid grid-cols-1 gap-3">
              {isLoadingChars ? (
                Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-lg" />)
              ) : charsData?.data ? (
                charsData.data.slice(0, 8).map((char, i) => (
                  <div key={i} className="flex gap-3 bg-card border border-border p-2 rounded-lg">
                    <img 
                      src={char.character?.images?.jpg?.image_url} 
                      alt={char.character?.name}
                      className="w-12 h-16 object-cover rounded-md"
                    />
                    <div className="flex flex-col justify-center">
                      <p className="font-semibold text-sm leading-tight">{char.character?.name}</p>
                      <p className="text-xs text-muted-foreground">{char.role}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center p-4 text-muted-foreground">No characters found.</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
