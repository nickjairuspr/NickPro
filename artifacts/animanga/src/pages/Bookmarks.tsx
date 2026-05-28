import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Bookmark, Tv, BookOpen, Trash2 } from "lucide-react";

// For demo purposes, we'll use localStorage directly since the API hook might need a real backend
// In a full implementation, we'd use useGetBookmarks and useRemoveBookmark

export function Bookmarks() {
  const [bookmarks, setBookmarks] = useState<any[]>([]);

  useEffect(() => {
    // Load bookmarks from localStorage as a fallback
    const saved = localStorage.getItem("animanga_bookmarks");
    if (saved) {
      try {
        setBookmarks(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse bookmarks", e);
      }
    } else {
      // Mock data for display purposes since we don't have a real DB yet
      setBookmarks([
        { id: "1", contentId: "21", contentType: "anime", title: "One Piece", coverImage: "https://cdn.myanimelist.net/images/anime/6/73245l.jpg" },
        { id: "2", contentId: "11061", contentType: "anime", title: "Hunter x Hunter", coverImage: "https://cdn.myanimelist.net/images/anime/1337/99013l.jpg" },
        { id: "3", contentId: "2", contentType: "manga", title: "Berserk", coverImage: "https://uploads.mangadex.org/covers/801513ba-a712-498c-8f57-cae55b38cc92/2a5c2d3a-23ce-4277-bf30-b384ff6601b0.jpg" }
      ]);
    }
  }, []);

  const removeBookmark = (id: string) => {
    const newBookmarks = bookmarks.filter(b => b.id !== id);
    setBookmarks(newBookmarks);
    localStorage.setItem("animanga_bookmarks", JSON.stringify(newBookmarks));
  };

  const animeBookmarks = bookmarks.filter(b => b.contentType === "anime");
  const mangaBookmarks = bookmarks.filter(b => b.contentType === "manga");

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto w-full">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center text-primary">
          <Bookmark className="w-6 h-6 fill-current" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">Your List</h1>
          <p className="text-muted-foreground">Saved anime and manga to check out later.</p>
        </div>
      </div>

      <div className="space-y-12">
        <section>
          <div className="flex items-center gap-2 mb-6 border-b border-border pb-4">
            <Tv className="w-5 h-5 text-primary" />
            <h2 className="text-2xl font-bold">Saved Anime</h2>
            <span className="bg-muted text-muted-foreground text-xs px-2 py-1 rounded-full ml-2">
              {animeBookmarks.length}
            </span>
          </div>

          {animeBookmarks.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {animeBookmarks.map(item => (
                <div key={item.id} className="relative group rounded-xl overflow-hidden bg-card border border-border">
                  <Link href={`/anime/${item.contentId}`}>
                    <div className="aspect-[2/3] w-full cursor-pointer">
                      <img src={item.coverImage} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </Link>
                  <button 
                    onClick={() => removeBookmark(item.id)}
                    className="absolute top-2 right-2 p-2 bg-destructive/80 hover:bg-destructive text-white rounded-md opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <div className="p-3">
                    <h3 className="font-semibold text-sm line-clamp-2">{item.title}</h3>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center p-12 bg-card border border-border rounded-xl text-muted-foreground">
              No anime saved yet.
            </div>
          )}
        </section>

        <section>
          <div className="flex items-center gap-2 mb-6 border-b border-border pb-4">
            <BookOpen className="w-5 h-5 text-accent" />
            <h2 className="text-2xl font-bold">Saved Manga</h2>
            <span className="bg-muted text-muted-foreground text-xs px-2 py-1 rounded-full ml-2">
              {mangaBookmarks.length}
            </span>
          </div>

          {mangaBookmarks.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {mangaBookmarks.map(item => (
                <div key={item.id} className="relative group rounded-xl overflow-hidden bg-card border border-border">
                  <Link href={`/manga/${item.contentId}`}>
                    <div className="aspect-[2/3] w-full cursor-pointer">
                      <img src={item.coverImage} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </Link>
                  <button 
                    onClick={() => removeBookmark(item.id)}
                    className="absolute top-2 right-2 p-2 bg-destructive/80 hover:bg-destructive text-white rounded-md opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <div className="p-3">
                    <h3 className="font-semibold text-sm line-clamp-2">{item.title}</h3>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center p-12 bg-card border border-border rounded-xl text-muted-foreground">
              No manga saved yet.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
