import { Link } from "wouter";
import { Bookmark, Tv, BookOpen, Trash2, Clock, Play } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useContinueWatching, useContinueReading } from "@/hooks/useContinueWatching";
import { useToast } from "@/components/shared/Toast";

interface BookmarkItem {
  id: string;
  contentId: string;
  contentType: string;
  title: string;
  coverImage: string;
}

function BookmarkCard({
  item,
  onRemove,
}: {
  item: BookmarkItem;
  onRemove: () => void;
}) {
  const href = `/${item.contentType}/${item.contentId}`;
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.88 }}
      className="relative group rounded-xl overflow-hidden bg-card border border-border"
    >
      <Link href={href}>
        <div className="aspect-poster cursor-pointer relative overflow-hidden">
          {item.coverImage ? (
            <img
              src={item.coverImage}
              alt={item.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-400"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs bg-muted">
              No Image
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="absolute inset-0 rounded-xl border border-primary/0 group-hover:border-primary/30 transition-all pointer-events-none" />
        </div>
      </Link>

      {/* Remove button */}
      <button
        onClick={(e) => { e.preventDefault(); onRemove(); }}
        className="absolute top-2 right-2 w-7 h-7 rounded-lg bg-destructive/80 hover:bg-destructive backdrop-blur-sm text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all z-10"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>

      <div className="p-2.5">
        <h3 className="font-semibold text-xs line-clamp-2 leading-tight">{item.title}</h3>
      </div>
    </motion.div>
  );
}

export function Bookmarks() {
  const [bookmarks, setBookmarks] = useLocalStorage<BookmarkItem[]>("animanga_bookmarks", []);
  const { items: continueWatching, removeProgress: removeCW } = useContinueWatching();
  const { items: continueReading, removeProgress: removeCR } = useContinueReading();
  const { toast } = useToast();

  const removeBookmark = (item: BookmarkItem) => {
    setBookmarks((prev) => prev.filter((b) => b.id !== item.id));
    toast(`Removed "${item.title}"`, "info");
  };

  const animeBookmarks = bookmarks.filter((b) => b.contentType === "anime");
  const mangaBookmarks = bookmarks.filter((b) => b.contentType === "manga");
  const isEmpty = bookmarks.length === 0 && continueWatching.length === 0 && continueReading.length === 0;

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto w-full pb-16">
      {/* Header */}
      <div className="flex items-center gap-3 mb-10">
        <div className="w-11 h-11 rounded-xl bg-primary/10 border border-primary/25 flex items-center justify-center">
          <Bookmark className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-display font-black text-gradient-green">Your Library</h1>
          <p className="text-sm text-muted-foreground">Saved anime, manga, and watch history</p>
        </div>
      </div>

      {isEmpty && (
        <div className="text-center py-24 glass rounded-2xl border border-border/40">
          <Bookmark className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-20" />
          <h2 className="text-xl font-bold mb-2">Nothing saved yet</h2>
          <p className="text-muted-foreground text-sm mb-6">
            Browse anime and manga, then save them to your library.
          </p>
          <div className="flex justify-center gap-3">
            <Link href="/anime">
              <button className="flex items-center gap-2 btn-primary px-5 py-2.5 rounded-xl text-sm font-bold">
                <Tv className="w-4 h-4" /> Browse Anime
              </button>
            </Link>
            <Link href="/manga">
              <button className="flex items-center gap-2 glass border border-border/60 hover:border-primary/30 px-5 py-2.5 rounded-xl text-sm font-bold transition-all">
                <BookOpen className="w-4 h-4" /> Browse Manga
              </button>
            </Link>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-12">
        {/* Continue Watching */}
        {continueWatching.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-5 border-b border-border/40 pb-4">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-secondary" />
                <h2 className="text-xl font-display font-bold">Continue Watching</h2>
                <span className="bg-muted text-muted-foreground text-xs px-2 py-0.5 rounded-full">{continueWatching.length}</span>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 md:gap-4">
              <AnimatePresence>
                {continueWatching.map((item) => (
                  <motion.div
                    key={item.animeId}
                    layout
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.88 }}
                    className="relative group rounded-xl overflow-hidden bg-card border border-border"
                  >
                    <Link href={`/watch/${item.animeId}/${item.episodeId}`}>
                      <div className="aspect-poster cursor-pointer relative overflow-hidden">
                        {item.coverImage && (
                          <img
                            src={item.coverImage}
                            alt={item.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-400"
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                        <div className="absolute bottom-0 left-0 right-0 p-2">
                          <p className="text-[10px] text-primary font-bold">Ep. {item.episodeNumber}</p>
                        </div>
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="w-10 h-10 rounded-full bg-primary/90 flex items-center justify-center glow-green-sm">
                            <Play className="w-5 h-5 text-primary-foreground fill-current ml-0.5" />
                          </div>
                        </div>
                      </div>
                    </Link>
                    <button
                      onClick={() => removeCW(item.animeId)}
                      className="absolute top-2 right-2 w-7 h-7 rounded-lg bg-destructive/80 hover:bg-destructive text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <div className="p-2.5">
                      <p className="font-semibold text-xs line-clamp-1">{item.title}</p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </section>
        )}

        {/* Continue Reading */}
        {continueReading.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-5 border-b border-border/40 pb-4">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-accent" />
                <h2 className="text-xl font-display font-bold">Continue Reading</h2>
                <span className="bg-muted text-muted-foreground text-xs px-2 py-0.5 rounded-full">{continueReading.length}</span>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 md:gap-4">
              <AnimatePresence>
                {continueReading.map((item) => (
                  <motion.div
                    key={item.mangaId}
                    layout
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.88 }}
                    className="relative group rounded-xl overflow-hidden bg-card border border-border"
                  >
                    <Link href={`/read/${item.mangaId}/${item.chapterId}`}>
                      <div className="aspect-poster cursor-pointer relative overflow-hidden">
                        {item.coverImage && (
                          <img src={item.coverImage} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                        <div className="absolute bottom-0 left-0 right-0 p-2">
                          <p className="text-[10px] text-accent font-bold">Ch. {item.chapterNumber}</p>
                        </div>
                      </div>
                    </Link>
                    <button
                      onClick={() => removeCR(item.mangaId)}
                      className="absolute top-2 right-2 w-7 h-7 rounded-lg bg-destructive/80 hover:bg-destructive text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <div className="p-2.5">
                      <p className="font-semibold text-xs line-clamp-1">{item.title}</p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </section>
        )}

        {/* Saved Anime */}
        {animeBookmarks.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-5 border-b border-border/40 pb-4">
              <Tv className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-display font-bold">Saved Anime</h2>
              <span className="bg-muted text-muted-foreground text-xs px-2 py-0.5 rounded-full">{animeBookmarks.length}</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 md:gap-4">
              <AnimatePresence>
                {animeBookmarks.map((item) => (
                  <BookmarkCard key={item.id} item={item} onRemove={() => removeBookmark(item)} />
                ))}
              </AnimatePresence>
            </div>
          </section>
        )}

        {/* Saved Manga */}
        {mangaBookmarks.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-5 border-b border-border/40 pb-4">
              <BookOpen className="w-5 h-5 text-secondary" />
              <h2 className="text-xl font-display font-bold">Saved Manga</h2>
              <span className="bg-muted text-muted-foreground text-xs px-2 py-0.5 rounded-full">{mangaBookmarks.length}</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 md:gap-4">
              <AnimatePresence>
                {mangaBookmarks.map((item) => (
                  <BookmarkCard key={item.id} item={item} onRemove={() => removeBookmark(item)} />
                ))}
              </AnimatePresence>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
