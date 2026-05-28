import { useParams, Link } from "wouter";
import { useGetMangaById, useGetMangaChapters } from "@workspace/api-client-react";
import { Star, BookmarkPlus, BookmarkCheck, BookOpen, Clock } from "lucide-react";
import { DetailSkeleton } from "@/components/shared/Loaders";
import { motion } from "framer-motion";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useToast } from "@/components/shared/Toast";
import { useContinueReading } from "@/hooks/useContinueWatching";

export function MangaDetail() {
  const { id } = useParams<{ id: string }>();

  const { data: manga, isLoading } = useGetMangaById(id || "");
  const { data: chaptersData, isLoading: isLoadingChapters } = useGetMangaChapters(id || "");

  const [bookmarks, setBookmarks] = useLocalStorage<Array<{ id: string; contentId: string; contentType: string; title: string; coverImage: string }>>(
    "animanga_bookmarks",
    [],
  );
  const { getProgress } = useContinueReading();
  const { toast } = useToast();

  const isBookmarked = bookmarks.some((b) => b.contentId === id && b.contentType === "manga");
  const continueProgress = id ? getProgress(id) : null;

  const toggleBookmark = () => {
    if (isBookmarked) {
      setBookmarks((prev) => prev.filter((b) => !(b.contentId === id && b.contentType === "manga")));
      toast("Removed from saved list", "info");
    } else {
      setBookmarks((prev) => [
        ...prev,
        {
          id: `manga-${id}`,
          contentId: id || "",
          contentType: "manga",
          title: manga?.title || "",
          coverImage: manga?.coverImage || "",
        },
      ]);
      toast("Added to saved list", "success");
    }
  };

  if (isLoading) return <DetailSkeleton />;
  if (!manga) return <div className="p-8 text-center text-muted-foreground">Manga not found.</div>;

  const chapters = chaptersData?.data || [];
  const firstChapter = chapters[0];
  const readHref = continueProgress
    ? `/read/${id}/${continueProgress.chapterId}`
    : firstChapter
    ? `/read/${id}/${firstChapter.id}`
    : null;
  const readLabel = continueProgress
    ? `Continue Ch. ${continueProgress.chapterNumber}`
    : "Start Reading";

  return (
    <div className="w-full pb-16">
      {/* ── Banner ── */}
      <div className="w-full h-[36vh] md:h-[48vh] relative overflow-hidden">
        <img
          src={manga.coverImage}
          alt={manga.title}
          className="w-full h-full object-cover opacity-20 blur-[2px] scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/75 to-transparent" />
      </div>

      <div className="px-4 md:px-8 max-w-7xl mx-auto w-full -mt-32 md:-mt-40 relative z-10">
        <div className="flex flex-col md:flex-row gap-6 md:gap-8 items-start">
          {/* ── Cover ── */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="w-40 md:w-56 shrink-0 mx-auto md:mx-0"
          >
            <div className="rounded-2xl overflow-hidden border-2 border-secondary/25 shadow-2xl">
              <img src={manga.coverImage} alt={manga.title} className="w-full aspect-poster object-cover" />
            </div>

            <div className="mt-4 flex flex-col gap-2.5">
              {readHref && (
                <Link href={readHref}>
                  <button className="w-full flex items-center justify-center gap-2 btn-primary py-3 rounded-xl font-bold text-sm shadow-lg">
                    <BookOpen className="w-4 h-4" /> {readLabel}
                  </button>
                </Link>
              )}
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
            className="flex flex-col flex-1 pt-0 md:pt-16"
          >
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {manga.type && (
                <span className="bg-secondary/10 text-secondary border border-secondary/25 px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wide">
                  {manga.type}
                </span>
              )}
              {manga.status && (
                <span className="text-xs text-muted-foreground">{manga.status}</span>
              )}
              {manga.score && (
                <span className="flex items-center gap-1 text-yellow-400 font-bold text-xs">
                  <Star className="w-3.5 h-3.5 fill-current" /> {manga.score}
                </span>
              )}
              {manga.latestChapter && (
                <span className="flex items-center gap-1 text-xs text-primary/70">
                  <BookOpen className="w-3 h-3" /> Ch. {manga.latestChapter}
                </span>
              )}
            </div>

            <h1 className="text-2xl md:text-5xl font-display font-black leading-tight mb-4 text-gradient-green">
              {manga.title}
            </h1>

            <div className="flex flex-wrap gap-2 mb-5">
              {manga.genres?.map((g) => (
                <span key={g} className="bg-secondary/8 text-secondary/80 border border-secondary/15 px-3 py-1 rounded-full text-xs font-medium">
                  {g}
                </span>
              ))}
            </div>

            <div className="glass rounded-2xl p-4 md:p-6">
              <h3 className="text-base font-bold mb-3">Synopsis</h3>
              <p className="text-muted-foreground leading-relaxed text-sm">
                {manga.description || "No synopsis available."}
              </p>
            </div>
          </motion.div>
        </div>

        {/* ── Chapter list ── */}
        <div className="mt-12">
          <div className="flex items-center justify-between mb-5 border-b border-border/40 pb-4">
            <h2 className="text-xl font-display font-bold flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-secondary" /> Chapters
            </h2>
            <span className="text-sm text-muted-foreground">{chapters.length} available</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {isLoadingChapters ? (
              Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="h-16 skeleton-green rounded-xl" />
              ))
            ) : chapters.length > 0 ? (
              chapters.map((chapter) => {
                const isCurrent = continueProgress?.chapterId === chapter.id;
                return (
                  <Link key={chapter.id} href={`/read/${manga.id}/${chapter.id}`}>
                    <div
                      className={`flex items-center justify-between p-4 glass rounded-xl border transition-all cursor-pointer group ${
                        isCurrent
                          ? "border-primary/40 bg-primary/5"
                          : "border-border/40 hover:border-secondary/30 hover:bg-secondary/4"
                      }`}
                    >
                      <div className="min-w-0">
                        <h4 className={`font-bold text-sm group-hover:text-secondary transition-colors ${isCurrent ? "text-primary" : ""}`}>
                          Chapter {chapter.chapter}
                          {isCurrent && <span className="ml-2 text-[10px] text-primary font-black">← CURRENT</span>}
                        </h4>
                        <div className="flex justify-between items-center mt-0.5 text-xs text-muted-foreground gap-2">
                          <span className="truncate">{chapter.title || "No title"}</span>
                          {chapter.publishedAt && (
                            <span className="flex items-center gap-1 shrink-0">
                              <Clock className="w-2.5 h-2.5" />
                              {new Date(chapter.publishedAt).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                      <BookOpen className="w-4 h-4 text-muted-foreground group-hover:text-secondary transition-colors ml-3 shrink-0" />
                    </div>
                  </Link>
                );
              })
            ) : (
              <div className="col-span-full text-center p-8 glass border border-border/40 rounded-xl text-muted-foreground text-sm">
                No chapters found.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
