import { useParams, Link } from "wouter";
import { 
  useGetMangaById, 
  useGetMangaChapters,
} from "@workspace/api-client-react";
import { Star, Bookmark as BookmarkIcon, BookOpen } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export function MangaDetail() {
  const { id } = useParams<{ id: string }>();
  
  const { data: manga, isLoading } = useGetMangaById(id || "");
  const { data: chaptersData, isLoading: isLoadingChapters } = useGetMangaChapters(id || "");

  if (isLoading) {
    return (
      <div className="w-full flex flex-col p-4 md:p-8 max-w-7xl mx-auto gap-8">
        <div className="flex flex-col md:flex-row gap-8">
          <Skeleton className="w-48 h-72 md:w-64 md:h-96 rounded-xl flex-shrink-0" />
          <div className="flex flex-col gap-4 w-full pt-8">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!manga) return <div className="p-8 text-center">Manga not found</div>;

  return (
    <div className="w-full pb-16 pt-8">
      <div className="px-4 md:px-8 max-w-7xl mx-auto w-full">
        <div className="flex flex-col md:flex-row gap-6 md:gap-8">
          {/* Cover */}
          <div className="w-48 md:w-64 flex-shrink-0 mx-auto md:mx-0">
            <img 
              src={manga.coverImage} 
              alt={manga.title} 
              className="w-full rounded-xl shadow-2xl border border-border"
            />
            
            <div className="mt-4 flex flex-col gap-2">
              {chaptersData?.data && chaptersData.data.length > 0 && (
                <Link href={`/read/${manga.id}/${chaptersData.data[0].id}`}>
                  <button className="w-full flex items-center justify-center gap-2 bg-accent hover:bg-accent/90 text-white py-3 rounded-lg font-bold transition-colors shadow-[0_0_20px_rgba(219,39,119,0.3)]">
                    <BookOpen className="w-5 h-5" /> Start Reading
                  </button>
                </Link>
              )}
              <button className="w-full flex items-center justify-center gap-2 bg-card hover:bg-muted border border-border text-foreground py-3 rounded-lg font-bold transition-colors">
                <BookmarkIcon className="w-5 h-5" /> Save to List
              </button>
            </div>
          </div>

          {/* Info */}
          <div className="flex flex-col flex-1">
            <div className="flex flex-wrap items-center gap-3 mb-2 text-sm text-muted-foreground">
              {manga.type && <span className="bg-accent/20 text-accent border border-accent/30 px-2 py-1 rounded-md uppercase font-bold text-xs">{manga.type}</span>}
              {manga.status && <span className="text-muted-foreground">{manga.status}</span>}
              {manga.score && <span className="flex items-center gap-1 text-yellow-400 font-bold"><Star className="w-4 h-4 fill-current" /> {manga.score}</span>}
            </div>

            <h1 className="text-3xl md:text-5xl font-black mb-4 leading-tight text-gradient-primary">
              {manga.title}
            </h1>

            <div className="flex flex-wrap gap-2 mb-6">
              {manga.genres?.map(g => (
                <span key={g} className="bg-secondary/10 text-secondary border border-secondary/20 px-3 py-1 rounded-full text-sm font-medium">
                  {g}
                </span>
              ))}
            </div>

            <div className="bg-card/50 p-4 md:p-6 rounded-xl border border-border shadow-inner">
              <h3 className="text-xl font-bold mb-3">Synopsis</h3>
              <p className="text-gray-300 leading-relaxed text-sm md:text-base">
                {manga.description || "No synopsis available."}
              </p>
            </div>
          </div>
        </div>

        {/* Chapters */}
        <div className="mt-12">
          <div className="flex items-center justify-between mb-6 border-b border-border pb-4">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-accent" /> 
              Chapters
            </h2>
            <span className="text-muted-foreground">{chaptersData?.data?.length || 0} Available</span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {isLoadingChapters ? (
              Array(12).fill(0).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-lg" />)
            ) : chaptersData?.data && chaptersData.data.length > 0 ? (
              chaptersData.data.map(chapter => (
                <Link key={chapter.id} href={`/read/${manga.id}/${chapter.id}`}>
                  <div className="flex flex-col p-4 bg-card border border-border rounded-lg hover:border-accent/50 hover:bg-accent/5 transition-all cursor-pointer group">
                    <h4 className="font-bold group-hover:text-accent transition-colors">
                      Chapter {chapter.chapter}
                    </h4>
                    <div className="flex justify-between items-center mt-1 text-xs text-muted-foreground">
                      <span className="line-clamp-1 flex-1">{chapter.title || "No title"}</span>
                      {chapter.publishedAt && <span>{new Date(chapter.publishedAt).toLocaleDateString()}</span>}
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <div className="col-span-full text-center p-8 bg-card border border-border rounded-lg text-muted-foreground">
                No chapters found.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
