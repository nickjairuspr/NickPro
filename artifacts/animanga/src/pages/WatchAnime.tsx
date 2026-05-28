import { useParams, Link, useLocation } from "wouter";
import { useState, useEffect, useRef } from "react";
import {
  useGetAnimeById,
  useGetAnimeEpisodes,
  getGetAnimeByIdQueryKey,
  getGetAnimeEpisodesQueryKey,
} from "@workspace/api-client-react";
import {
  ChevronLeft,
  ChevronRight,
  Server,
  AlertTriangle,
  Play,
  SkipForward,
  Loader2,
  ExternalLink,
  RefreshCw,
  List,
  X,
  Info,
  Globe,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useContinueWatching } from "@/hooks/useContinueWatching";
import { useToast } from "@/components/shared/Toast";

const STREAM_SERVERS = [
  {
    id: "vidsrc",
    label: "Server 1",
    tag: "HD",
    getUrl: (malId: number, ep: number) =>
      `https://vidsrc.to/embed/anime?mal_id=${malId}&episode=${ep}`,
  },
  {
    id: "vidsrc2",
    label: "Server 2",
    tag: "HD",
    getUrl: (malId: number, ep: number) =>
      `https://vidsrc.me/embed/anime?mal=${malId}&ep=${ep}`,
  },
  {
    id: "2embed",
    label: "Server 3",
    tag: "SD",
    getUrl: (malId: number, _ep: number) =>
      `https://www.2embed.cc/embed/${malId}`,
  },
  {
    id: "embedanime",
    label: "Server 4",
    tag: "SD",
    getUrl: (malId: number, ep: number) =>
      `https://www.2embed.cc/embedanime/${malId}/${ep}`,
  },
];

function isRunningOnReplit() {
  try {
    return (
      window.location.hostname.includes("replit") ||
      window.location.hostname.includes("repl.co") ||
      window.location.hostname.includes("picard") ||
      window.location.hostname === "localhost"
    );
  } catch {
    return true;
  }
}

export function WatchAnime() {
  const { animeId: aId, episodeId: eId } = useParams<{
    animeId: string;
    episodeId: string;
  }>();
  const [, setLocation] = useLocation();
  const animeId = parseInt(aId || "0", 10);
  const episodeId = parseInt(eId || "0", 10);

  const [serverId, setServerId] = useState(STREAM_SERVERS[0].id);
  const [iframeKey, setIframeKey] = useState(0);
  const [iframeLoading, setIframeLoading] = useState(true);
  const [showEpisodes, setShowEpisodes] = useState(true);
  const [showDevNotice, setShowDevNotice] = useState(isRunningOnReplit());
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const { addProgress } = useContinueWatching();
  const { toast } = useToast();

  const { data: anime, isLoading: isLoadingAnime } = useGetAnimeById(animeId, {
    query: { enabled: !!animeId, queryKey: getGetAnimeByIdQueryKey(animeId) },
  });

  const { data: episodesData, isLoading: isLoadingEpisodes } = useGetAnimeEpisodes(animeId, {
    query: { enabled: !!animeId, queryKey: getGetAnimeEpisodesQueryKey(animeId) },
  });

  const episodes = episodesData?.data || [];
  const currentIdx = episodes.findIndex(
    (e) => e.mal_id === episodeId || e.episode === episodeId,
  );
  const currentEpisode = episodes[currentIdx];
  const nextEpisode = currentIdx >= 0 && currentIdx < episodes.length - 1 ? episodes[currentIdx + 1] : null;
  const prevEpisode = currentIdx > 0 ? episodes[currentIdx - 1] : null;
  const epNumber = currentEpisode?.episode || episodeId;

  const activeServer = STREAM_SERVERS.find((s) => s.id === serverId) ?? STREAM_SERVERS[0];
  const embedUrl = activeServer.getUrl(animeId, epNumber);

  useEffect(() => {
    setIframeLoading(true);
    setIframeKey((k) => k + 1);
  }, [animeId, episodeId, serverId]);

  useEffect(() => {
    if (anime && epNumber) {
      addProgress({
        animeId,
        episodeId,
        episodeNumber: epNumber,
        title: anime.title_english || anime.title || "",
        coverImage: anime.images?.jpg?.image_url || "",
        watchedAt: Date.now(),
      });
    }
  }, [animeId, episodeId, epNumber]);

  const handleServerChange = (id: string) => {
    setServerId(id);
    toast(`Switched to ${STREAM_SERVERS.find((s) => s.id === id)?.label}`, "info");
  };

  const handleNextEpisode = () => {
    if (nextEpisode) {
      setLocation(`/watch/${animeId}/${nextEpisode.mal_id}`);
    }
  };

  return (
    <div className="flex flex-col bg-[#050908] min-h-screen text-foreground">
      {/* ── Top bar ── */}
      <div className="flex items-center justify-between gap-3 px-3 md:px-5 py-2.5 glass border-b border-border/40 sticky top-0 z-40">
        <div className="flex items-center gap-3 min-w-0">
          <Link href={`/anime/${animeId}`}>
            <button className="w-8 h-8 rounded-lg bg-card border border-border/60 flex items-center justify-center hover:border-primary/40 transition-colors shrink-0">
              <ChevronLeft className="w-4 h-4" />
            </button>
          </Link>
          <div className="min-w-0">
            {isLoadingAnime ? (
              <div className="h-4 w-36 skeleton-green rounded" />
            ) : (
              <p className="font-bold text-sm truncate leading-none">
                {anime?.title_english || anime?.title}
              </p>
            )}
            <p className="text-xs text-muted-foreground mt-0.5">
              Episode {epNumber}
              {currentEpisode?.title ? ` — ${currentEpisode.title}` : ""}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {prevEpisode && (
            <button
              onClick={() => setLocation(`/watch/${animeId}/${prevEpisode.mal_id}`)}
              className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-card border border-border/60 text-xs font-medium hover:border-primary/40 transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Prev
            </button>
          )}
          {nextEpisode && (
            <button
              onClick={handleNextEpisode}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:bg-primary/90 transition-colors glow-green-sm"
            >
              Next <SkipForward className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            onClick={() => setShowEpisodes((s) => !s)}
            className="w-8 h-8 rounded-lg bg-card border border-border/60 flex items-center justify-center hover:border-primary/40 transition-colors"
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ── Dev environment notice ── */}
      <AnimatePresence>
        {showDevNotice && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="flex items-start gap-3 bg-primary/8 border-b border-primary/20 px-4 py-3 text-sm">
              <Globe className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <div className="flex-1 text-muted-foreground">
                <span className="text-primary font-semibold">Dev environment detected.</span>{" "}
                Stream embeds are blocked by third-party CSP/X-Frame-Options headers in preview iframes. They{" "}
                <span className="text-foreground font-medium">will work correctly</span> when deployed to your own domain.
                Try different servers below if one doesn't load.
              </div>
              <button
                onClick={() => setShowDevNotice(false)}
                className="text-muted-foreground hover:text-foreground shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Main layout ── */}
      <div className="flex flex-1 flex-col lg:flex-row overflow-hidden">
        {/* ── Player column ── */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Video player */}
          <div className="relative bg-black" style={{ paddingTop: "56.25%" }}>
            {iframeLoading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black gap-3 z-10">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
                <p className="text-sm text-muted-foreground">Loading stream...</p>
              </div>
            )}
            <iframe
              key={iframeKey}
              ref={iframeRef}
              src={embedUrl}
              className="absolute inset-0 w-full h-full border-0"
              allowFullScreen
              allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
              referrerPolicy="no-referrer"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-presentation"
              onLoad={() => setIframeLoading(false)}
            />
          </div>

          {/* Server selector + controls */}
          <div className="bg-card/60 border-t border-border/40 px-4 py-3 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
                <Server className="w-3.5 h-3.5" /> SERVERS:
              </span>
              {STREAM_SERVERS.map((s) => (
                <button
                  key={s.id}
                  onClick={() => handleServerChange(s.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                    serverId === s.id
                      ? "bg-primary text-primary-foreground border-primary glow-green-sm"
                      : "bg-card border-border/60 text-muted-foreground hover:border-primary/40 hover:text-foreground"
                  }`}
                >
                  {s.label}
                  <span
                    className={`ml-1 text-[9px] ${
                      serverId === s.id ? "text-primary-foreground/70" : "text-muted-foreground/70"
                    }`}
                  >
                    {s.tag}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <button
                onClick={() => { setIframeLoading(true); setIframeKey((k) => k + 1); }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-card border border-border/60 hover:border-primary/40 text-xs font-medium text-muted-foreground hover:text-foreground transition-all"
              >
                <RefreshCw className="w-3 h-3" /> Reload
              </button>
              <a
                href={embedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-card border border-border/60 hover:border-primary/40 text-xs font-medium text-muted-foreground hover:text-foreground transition-all"
              >
                <ExternalLink className="w-3 h-3" /> Open Tab
              </a>
            </div>
          </div>

          {/* Episode info */}
          {currentEpisode && (
            <div className="px-4 py-3 border-t border-border/30 bg-background/30">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-bold text-sm">
                    Episode {epNumber}
                    {currentEpisode.title ? ` — ${currentEpisode.title}` : ""}
                  </p>
                  {currentEpisode.aired && (
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Aired {new Date(currentEpisode.aired).toLocaleDateString()}
                    </p>
                  )}
                </div>
                <Link href={`/anime/${animeId}`}>
                  <button className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors">
                    <Info className="w-3.5 h-3.5" /> Show info
                  </button>
                </Link>
              </div>
            </div>
          )}

          {/* Next episode prompt */}
          {nextEpisode && (
            <div className="mx-4 mt-2 mb-3 flex items-center justify-between gap-3 px-4 py-3 rounded-xl glass border border-primary/15">
              <div>
                <p className="text-xs text-muted-foreground">Up next</p>
                <p className="text-sm font-semibold">
                  Episode {nextEpisode.episode || ""}{" "}
                  {nextEpisode.title ? `— ${nextEpisode.title}` : ""}
                </p>
              </div>
              <button
                onClick={handleNextEpisode}
                className="flex items-center gap-2 px-4 py-2 rounded-lg btn-primary text-sm shrink-0"
              >
                <Play className="w-4 h-4 fill-current" /> Play Next
              </button>
            </div>
          )}
        </div>

        {/* ── Episode list sidebar ── */}
        <AnimatePresence>
          {showEpisodes && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: "100%", opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 260 }}
              className="lg:w-80 xl:w-96 border-t lg:border-t-0 lg:border-l border-border/40 flex flex-col bg-card/40 max-h-[50vh] lg:max-h-none overflow-hidden"
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-border/40 bg-background/40 shrink-0">
                <h2 className="font-bold text-sm flex items-center gap-2">
                  <List className="w-4 h-4 text-primary" />
                  Episodes
                  <span className="text-xs text-muted-foreground font-normal">
                    ({episodes.length})
                  </span>
                </h2>
                <button
                  onClick={() => setShowEpisodes(false)}
                  className="text-muted-foreground hover:text-foreground lg:hidden"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
                {isLoadingEpisodes ? (
                  Array.from({ length: 10 }).map((_, i) => (
                    <div key={i} className="h-12 w-full skeleton-green rounded-lg" />
                  ))
                ) : episodes.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-muted-foreground text-sm gap-2">
                    <AlertTriangle className="w-8 h-8 opacity-30" />
                    <p>No episode list from API</p>
                    <p className="text-xs opacity-60">Streams may still work</p>
                  </div>
                ) : (
                  episodes.map((ep, idx) => {
                    const isActive = ep.mal_id === episodeId || ep.episode === episodeId;
                    return (
                      <Link key={ep.mal_id} href={`/watch/${animeId}/${ep.mal_id}`}>
                        <div
                          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-all ${
                            isActive
                              ? "bg-primary/12 border border-primary/30 text-primary"
                              : "hover:bg-muted/60 text-foreground border border-transparent"
                          }`}
                        >
                          <span
                            className={`font-black w-7 text-center text-sm shrink-0 ${
                              isActive ? "text-primary" : "text-muted-foreground"
                            }`}
                          >
                            {ep.episode ?? idx + 1}
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium truncate">
                              {ep.title || `Episode ${ep.episode ?? idx + 1}`}
                            </p>
                            {ep.aired && (
                              <p className="text-[10px] text-muted-foreground">
                                {new Date(ep.aired).toLocaleDateString()}
                              </p>
                            )}
                          </div>
                          {isActive && (
                            <div className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 pulse-glow" />
                          )}
                        </div>
                      </Link>
                    );
                  })
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
