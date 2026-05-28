import { useParams, Link, useLocation } from "wouter";
import { useEffect, useState } from "react";
import { 
  useGetMangaById, 
  useGetMangaChapters,
  useGetMangaChapterPages
} from "@workspace/api-client-react";
import { ChevronLeft, ChevronRight, Menu, X } from "lucide-react";

export function ReadManga() {
  const [, setLocation] = useLocation();
  const { mangaId, chapterId } = useParams<{ mangaId: string, chapterId: string }>();
  const [showMenu, setShowMenu] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  
  const { data: manga } = useGetMangaById(mangaId || "");
  const { data: chaptersData } = useGetMangaChapters(mangaId || "");
  const { data: pagesData, isLoading: isLoadingPages } = useGetMangaChapterPages(chapterId || "");

  const chapters = chaptersData?.data || [];
  const currentChapterIndex = chapters.findIndex(c => c.id === chapterId);
  const prevChapter = currentChapterIndex < chapters.length - 1 ? chapters[currentChapterIndex + 1] : null;
  const nextChapter = currentChapterIndex > 0 ? chapters[currentChapterIndex - 1] : null;
  const currentChapter = chapters[currentChapterIndex];

  // Toggle menu on click/tap in middle of screen
  const handlePageClick = (e: React.MouseEvent) => {
    // Only toggle if not clicking on UI elements
    if ((e.target as HTMLElement).tagName.toLowerCase() !== 'button') {
      setShowMenu(!showMenu);
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      if (showMenu) setShowMenu(false);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [showMenu]);

  return (
    <div className="w-full min-h-screen bg-[#0a0a0a]" onClick={handlePageClick}>
      {/* Top Nav (Auto-hides) */}
      <div className={`fixed top-0 left-0 right-0 glass-nav border-b border-border/20 z-50 transition-transform duration-300 ${showMenu ? 'translate-y-0' : '-translate-y-full'}`}>
        <div className="max-w-4xl mx-auto p-4 flex items-center justify-between">
          <Link href={`/manga/${mangaId}`}>
            <button className="p-2 hover:bg-white/10 rounded-full transition-colors text-white">
              <ChevronLeft className="w-6 h-6" />
            </button>
          </Link>
          <div className="text-center flex-1 mx-4">
            <h1 className="font-bold text-white line-clamp-1">{manga?.title || "Loading..."}</h1>
            <p className="text-sm text-gray-400">Chapter {currentChapter?.chapter || "..."}</p>
          </div>
          <button 
            className="p-2 hover:bg-white/10 rounded-full transition-colors text-white"
            onClick={(e) => { e.stopPropagation(); setShowSidebar(true); }}
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Chapter Sidebar */}
      {showSidebar && (
        <div className="fixed inset-0 z-[60] flex justify-end bg-black/60 backdrop-blur-sm" onClick={() => setShowSidebar(false)}>
          <div 
            className="w-80 h-full bg-card border-l border-border flex flex-col"
            onClick={e => e.stopPropagation()}
          >
            <div className="p-4 border-b border-border flex justify-between items-center">
              <h2 className="font-bold">Chapters</h2>
              <button onClick={() => setShowSidebar(false)}><X className="w-5 h-5" /></button>
            </div>
            <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
              {chapters.map(c => (
                <div 
                  key={c.id}
                  onClick={() => {
                    setLocation(`/read/${mangaId}/${c.id}`);
                    setShowSidebar(false);
                  }}
                  className={`p-3 rounded-md cursor-pointer text-sm transition-colors ${
                    c.id === chapterId ? 'bg-accent/20 text-accent font-bold' : 'hover:bg-muted'
                  }`}
                >
                  Chapter {c.chapter} {c.title ? `- ${c.title}` : ''}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Pages Container */}
      <div className="max-w-3xl mx-auto pt-10 pb-24 min-h-screen flex flex-col items-center">
        {isLoadingPages ? (
          <div className="flex items-center justify-center h-[50vh] text-accent">Loading pages...</div>
        ) : pagesData?.data && pagesData.data.length > 0 ? (
          <div className="flex flex-col w-full">
            {pagesData.data.map(page => (
              <img 
                key={page.page}
                src={page.proxiedUrl || page.url}
                alt={`Page ${page.page}`}
                className="w-full h-auto object-contain bg-muted/20"
                loading="lazy"
                onError={(e) => {
                  // Fallback if proxy fails
                  (e.target as HTMLImageElement).src = page.url;
                }}
              />
            ))}
          </div>
        ) : (
          <div className="flex items-center justify-center h-[50vh] text-muted-foreground">Failed to load pages.</div>
        )}
        
        {/* Navigation at bottom of chapter */}
        {!isLoadingPages && (
          <div className="w-full flex gap-4 p-8 justify-center">
            {prevChapter && (
              <Link href={`/read/${mangaId}/${prevChapter.id}`}>
                <button className="flex items-center gap-2 px-6 py-3 bg-card hover:bg-muted border border-border rounded-full font-semibold transition-colors">
                  <ChevronLeft className="w-5 h-5" /> Prev Chapter
                </button>
              </Link>
            )}
            {nextChapter && (
              <Link href={`/read/${mangaId}/${nextChapter.id}`}>
                <button className="flex items-center gap-2 px-6 py-3 bg-accent text-white hover:bg-accent/90 rounded-full font-semibold transition-colors shadow-lg">
                  Next Chapter <ChevronRight className="w-5 h-5" />
                </button>
              </Link>
            )}
          </div>
        )}
      </div>

      {/* Bottom Nav (Auto-hides) */}
      <div className={`fixed bottom-0 left-0 right-0 glass-nav border-t border-border/20 z-50 transition-transform duration-300 p-4 ${showMenu ? 'translate-y-0' : 'translate-y-full'}`}>
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <button 
            disabled={!prevChapter}
            onClick={(e) => {
              e.stopPropagation();
              if (prevChapter) setLocation(`/read/${mangaId}/${prevChapter.id}`);
            }}
            className={`p-2 rounded-full flex items-center gap-1 ${prevChapter ? 'text-white hover:bg-white/10' : 'text-gray-600'}`}
          >
            <ChevronLeft className="w-5 h-5" /> Prev
          </button>
          
          <div className="text-xs text-gray-400">
            {pagesData?.data?.length || 0} Pages
          </div>

          <button 
            disabled={!nextChapter}
            onClick={(e) => {
              e.stopPropagation();
              if (nextChapter) setLocation(`/read/${mangaId}/${nextChapter.id}`);
            }}
            className={`p-2 rounded-full flex items-center gap-1 ${nextChapter ? 'text-accent hover:bg-accent/10' : 'text-gray-600'}`}
          >
            Next <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
