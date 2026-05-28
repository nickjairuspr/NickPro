import { useParams, Link, useLocation } from "wouter";
import { useEffect, useState, useRef } from "react";
import {
  useGetMangaById,
  useGetMangaChapters,
  useGetMangaChapterPages,
} from "@workspace/api-client-react";
import { ChevronLeft, ChevronRight, Menu, X, BookOpen, List, Settings, Maximize2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useContinueReading } from "@/hooks/useContinueWatching";

type ReaderMode = "strip" | "paged";

export function ReadManga() {
  const [, setLocation] = useLocation();
  const { mangaId, chapterId } = useParams<{ mangaId: string; chapterId: string }>();

  const [showUI, setShowUI] = useState(true);
  const [showSidebar, setShowSidebar] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [readerMode, setReaderMode] = useState<ReaderMode>("strip");
  const [pageIndex, setPageIndex] = useState(0);
  const [wideMode, setWideMode] = useState(false);
  const uiTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { addProgress } = useContinueReading();

  const { data: manga } = useGetMangaById(mangaId || "");
  const { data: chaptersData } = useGetMangaChapters(mangaId || "");
  const { data: pagesData, isLoading: isLoadingPages } = useGetMangaChapterPages(chapterId || "");

  const chapters = chaptersData?.data || [];
  const pages = pagesData?.data || [];
  const currentChapterIdx = chapters.findIndex((c) => c.id === chapterId);
  const currentChapter = chapters[currentChapterIdx];
  const prevChapter = currentChapterIdx < chapters.length - 1 ? chapters[currentChapterIdx + 1] : null;
  const nextChapter = currentChapterIdx > 0 ? chapters[currentChapterIdx - 1] : null;

  useEffect(() => {
    if (manga && currentChapter) {
      addProgress({
        mangaId: mangaId || "",
        chapterId: chapterId || "",
        chapterNumber: currentChapter.chapter || "?",
        title: manga.title || "",
        coverImage: manga.coverImage || "",
        readAt: Date.now(),
      });
    }
  }, [mangaId, chapterId]);

  useEffect(() => {
    setPageIndex(0);
  }, [chapterId]);

  const showUITemporarily = () => {
    setShowUI(true);
    if (uiTimeout.current) clearTimeout(uiTimeout.current);
    uiTimeout.current = setTimeout(() => setShowUI(false), 3500);
  };

  const handleClick = (e: React.MouseEvent) => {
    const tag = (e.target as HTMLElement).tagName.toLowerCase();
    if (tag === "button" || tag === "a" || tag === "img") return;
    if (readerMode === "paged") {
      const w = window.innerWidth;
      const x = e.clientX;
      if (x < w / 3) {
        setPageIndex((i) => Math.max(0, i - 1));
      } else if (x > (w * 2) / 3) {
        setPageIndex((i) => Math.min(pages.length - 1, i + 1));
      } else {
        showUITemporarily();
      }
    } else {
      showUITemporarily();
    }
  };

  return (
    <div
      className="relative bg-[#030504] min-h-screen text-white select-none"
      onClick={handleClick}
    >
      {/* ── Top nav ── */}
      <AnimatePresence>
        {showUI && (
          <motion.div
            initial={{ y: -64 }}
            animate={{ y: 0 }}
            exit={{ y: -64 }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
            className="fixed top-0 left-0 right-0 z-50 glass-nav border-b border-border/20"
          >
            <div className="flex items-center justify-between px-4 py-3 max-w-4xl mx-auto">
              <Link href={`/manga/${mangaId}`}>
                <button className="w-9 h-9 rounded-xl glass border border-border/40 flex items-center justify-center hover:border-primary/40 transition-colors">
                  <ChevronLeft className="w-5 h-5" />
                </button>
              </Link>

              <div className="text-center flex-1 mx-4 min-w-0">
                <p className="font-bold text-sm truncate">{manga?.title || "Loading..."}</p>
                <p className="text-xs text-muted-foreground">
                  Chapter {currentChapter?.chapter || "..."}
                  {readerMode === "paged" && pages.length > 0 && (
                    <span className="ml-2 text-primary">
                      {pageIndex + 1} / {pages.length}
                    </span>
                  )}
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={(e) => { e.stopPropagation(); setShowSettings((s) => !s); }}
                  className="w-9 h-9 rounded-xl glass border border-border/40 flex items-center justify-center hover:border-primary/40 transition-colors"
                >
                  <Settings className="w-4 h-4" />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); setShowSidebar(true); }}
                  className="w-9 h-9 rounded-xl glass border border-border/40 flex items-center justify-center hover:border-primary/40 transition-colors"
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Settings panel */}
            <AnimatePresence>
              {showSettings && (
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: "auto" }}
                  exit={{ height: 0 }}
                  className="overflow-hidden border-t border-border/20"
                >
                  <div className="flex flex-wrap items-center gap-4 px-4 py-3 max-w-4xl mx-auto">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground font-medium">MODE:</span>
                      <div className="flex gap-1">
                        {(["strip", "paged"] as const).map((m) => (
                          <button
                            key={m}
                            onClick={(e) => { e.stopPropagation(); setReaderMode(m); }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                              readerMode === m
                                ? "bg-primary text-primary-foreground border-primary glow-green-sm"
                                : "glass border-border/40 text-muted-foreground hover:border-primary/30"
                            }`}
                          >
                            {m === "strip" ? "Long Strip" : "Page by Page"}
                          </button>
                        ))}
                      </div>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); setWideMode((w) => !w); }}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                        wideMode
                          ? "bg-primary text-primary-foreground border-primary"
                          : "glass border-border/40 text-muted-foreground"
                      }`}
                    >
                      <Maximize2 className="w-3 h-3" /> Wide
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Chapter sidebar ── */}
      <AnimatePresence>
        {showSidebar && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm flex justify-end"
            onClick={() => setShowSidebar(false)}
          >
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="w-72 h-full glass border-l border-border/30 flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-4 border-b border-border/30">
                <h2 className="font-bold flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-primary" /> Chapters
                </h2>
                <button onClick={() => setShowSidebar(false)}>
                  <X className="w-5 h-5 text-muted-foreground" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
                {chapters.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => {
                      setLocation(`/read/${mangaId}/${c.id}`);
                      setShowSidebar(false);
                    }}
                    className={`w-full text-left p-3 rounded-xl text-sm transition-all mb-1 ${
                      c.id === chapterId
                        ? "bg-primary/15 text-primary font-bold border border-primary/25"
                        : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                    }`}
                  >
                    Chapter {c.chapter}
                    {c.title ? <span className="block text-xs opacity-60 truncate">{c.title}</span> : null}
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Pages ── */}
      <div
        className={`pt-12 pb-24 min-h-screen flex flex-col items-center ${
          wideMode ? "max-w-none px-0" : "max-w-3xl mx-auto px-0"
        }`}
      >
        {isLoadingPages ? (
          <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
            <div className="w-10 h-10 rounded-full border-2 border-primary border-t-transparent animate-spin" />
            <p className="text-sm text-muted-foreground">Loading pages...</p>
          </div>
        ) : pages.length > 0 ? (
          readerMode === "strip" ? (
            <div className="flex flex-col w-full">
              {pages.map((page) => (
                <img
                  key={page.page}
                  src={page.proxiedUrl || page.url}
                  alt={`Page ${page.page}`}
                  className="w-full h-auto object-contain"
                  loading="lazy"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = page.url;
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center w-full min-h-screen px-2">
              <AnimatePresence mode="wait">
                <motion.img
                  key={pageIndex}
                  src={pages[pageIndex]?.proxiedUrl || pages[pageIndex]?.url}
                  alt={`Page ${pageIndex + 1}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="max-h-screen w-auto max-w-full object-contain"
                  onError={(e) => {
                    if (pages[pageIndex]?.url) {
                      (e.target as HTMLImageElement).src = pages[pageIndex].url;
                    }
                  }}
                />
              </AnimatePresence>
            </div>
          )
        ) : (
          <div className="flex items-center justify-center h-[60vh] text-muted-foreground text-sm">
            Failed to load chapter pages.
          </div>
        )}

        {/* End-of-chapter navigation */}
        {!isLoadingPages && pages.length > 0 && readerMode === "strip" && (
          <div className="w-full flex gap-4 p-8 justify-center flex-wrap">
            {prevChapter && (
              <Link href={`/read/${mangaId}/${prevChapter.id}`}>
                <button className="flex items-center gap-2 px-6 py-3 glass border border-border/50 hover:border-primary/40 rounded-full font-semibold text-sm transition-all">
                  <ChevronLeft className="w-4 h-4" /> Prev Chapter
                </button>
              </Link>
            )}
            {nextChapter && (
              <Link href={`/read/${mangaId}/${nextChapter.id}`}>
                <button className="flex items-center gap-2 px-6 py-3 btn-primary rounded-full font-bold text-sm shadow-lg">
                  Next Chapter <ChevronRight className="w-4 h-4" />
                </button>
              </Link>
            )}
          </div>
        )}
      </div>

      {/* ── Bottom nav ── */}
      <AnimatePresence>
        {showUI && (
          <motion.div
            initial={{ y: 80 }}
            animate={{ y: 0 }}
            exit={{ y: 80 }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 z-50 glass-nav border-t border-border/20"
          >
            <div className="max-w-4xl mx-auto flex items-center justify-between p-4">
              <button
                disabled={!prevChapter}
                onClick={(e) => { e.stopPropagation(); if (prevChapter) setLocation(`/read/${mangaId}/${prevChapter.id}`); }}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all border ${
                  prevChapter
                    ? "glass border-border/40 hover:border-primary/40 text-white"
                    : "text-muted-foreground border-transparent cursor-not-allowed opacity-40"
                }`}
              >
                <ChevronLeft className="w-4 h-4" /> Prev
              </button>

              <div className="text-xs text-muted-foreground text-center">
                {readerMode === "paged" ? (
                  <span className="text-primary font-semibold">{pageIndex + 1} / {pages.length}</span>
                ) : (
                  <span>{pages.length} pages</span>
                )}
              </div>

              <button
                disabled={!nextChapter}
                onClick={(e) => { e.stopPropagation(); if (nextChapter) setLocation(`/read/${mangaId}/${nextChapter.id}`); }}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all border ${
                  nextChapter
                    ? "bg-primary text-primary-foreground border-primary glow-green-sm font-bold"
                    : "text-muted-foreground border-transparent cursor-not-allowed opacity-40"
                }`}
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
