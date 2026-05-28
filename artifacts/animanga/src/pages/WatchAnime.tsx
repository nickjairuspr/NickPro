import { useParams, Link } from "wouter";
import { useState } from "react";
import { 
  useGetAnimeById, 
  useGetAnimeEpisodes,
  getGetAnimeByIdQueryKey,
  getGetAnimeEpisodesQueryKey
} from "@workspace/api-client-react";
import { ChevronLeft, Info, Server, AlertTriangle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export function WatchAnime() {
  const { animeId: aId, episodeId: eId } = useParams<{ animeId: string, episodeId: string }>();
  const animeId = parseInt(aId || "0", 10);
  const episodeId = parseInt(eId || "0", 10);
  
  const [embedSource, setEmbedSource] = useState<"2embed" | "vidsrc">("2embed");
  
  const { data: anime, isLoading: isLoadingAnime } = useGetAnimeById(animeId, { 
    query: { enabled: !!animeId, queryKey: getGetAnimeByIdQueryKey(animeId) } 
  });
  
  const { data: episodesData, isLoading: isLoadingEpisodes } = useGetAnimeEpisodes(animeId, { 
    query: { enabled: !!animeId, queryKey: getGetAnimeEpisodesQueryKey(animeId) } 
  });

  const episodes = episodesData?.data || [];
  const currentEpisode = episodes.find(e => e.mal_id === episodeId) || episodes.find(e => e.episode === episodeId);
  const epNumber = currentEpisode?.episode || episodeId;

  const getEmbedUrl = () => {
    if (embedSource === "2embed") {
      // 2embed format is usually just TMDB ID, but for anime we might need a different source
      // This is a placeholder for the requested embed format
      return `https://www.2embed.cc/embed/${animeId}`;
    } else {
      return `https://vidsrc.to/embed/anime/${animeId}/${epNumber}`;
    }
  };

  return (
    <div className="w-full flex flex-col h-[calc(100vh-4rem)]">
      <div className="bg-background border-b border-border p-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href={`/anime/${animeId}`}>
            <button className="p-2 hover:bg-card rounded-full transition-colors">
              <ChevronLeft className="w-5 h-5" />
            </button>
          </Link>
          <div>
            {isLoadingAnime ? (
              <Skeleton className="h-6 w-48" />
            ) : (
              <h1 className="font-bold line-clamp-1">{anime?.title_english || anime?.title}</h1>
            )}
            <p className="text-sm text-muted-foreground flex items-center gap-2">
              Episode {epNumber} {currentEpisode?.title ? `- ${currentEpisode.title}` : ''}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setEmbedSource(s => s === "2embed" ? "vidsrc" : "2embed")}
            className="flex items-center gap-2 px-3 py-1.5 bg-card hover:bg-muted border border-border rounded-md text-sm font-medium transition-colors"
          >
            <Server className="w-4 h-4" /> Change Server
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Player Area */}
        <div className="flex-1 bg-black relative flex flex-col h-full overflow-hidden">
          <div className="w-full flex-1 relative bg-black flex items-center justify-center">
            <iframe 
              src={getEmbedUrl()}
              className="absolute inset-0 w-full h-full border-0"
              allowFullScreen
              allow="autoplay; fullscreen"
            />
          </div>
          
          <div className="bg-card border-t border-border p-4">
            <div className="flex items-start gap-2 bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 p-3 rounded-lg text-sm">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              <p>
                Video taking too long to load or showing an error? Try clicking "Change Server" at the top right to switch video providers.
              </p>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="w-full lg:w-80 xl:w-96 bg-card border-l border-border flex flex-col h-full">
          <div className="p-4 border-b border-border bg-background/50">
            <h2 className="font-bold text-lg">Episodes</h2>
          </div>
          
          <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
            {isLoadingEpisodes ? (
              Array(10).fill(0).map((_, i) => <Skeleton key={i} className="h-12 w-full rounded-md" />)
            ) : (
              episodes.map(ep => {
                const isActive = ep.mal_id === episodeId || ep.episode === episodeId;
                return (
                  <Link key={ep.mal_id} href={`/watch/${animeId}/${ep.mal_id}`}>
                    <div className={`p-3 rounded-md cursor-pointer flex items-center gap-3 transition-colors ${
                      isActive 
                        ? 'bg-primary/20 border border-primary/50 text-primary' 
                        : 'hover:bg-muted text-foreground'
                    }`}>
                      <span className={`font-bold w-6 text-center ${isActive ? 'text-primary' : 'text-muted-foreground'}`}>
                        {ep.episode || ep.mal_id}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-medium truncate ${isActive ? '' : ''}`}>
                          {ep.title || `Episode ${ep.episode}`}
                        </p>
                      </div>
                      {isActive && <div className="w-2 h-2 rounded-full bg-primary shadow-[0_0_8px_rgba(138,43,226,0.8)]" />}
                    </div>
                  </Link>
                )
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
