import { Link } from "wouter";
import { Star, Clock } from "lucide-react";
import type { MangaItem } from "@workspace/api-client-react";

interface MangaCardProps {
  manga: MangaItem;
}

export function MangaCard({ manga }: MangaCardProps) {
  return (
    <Link href={`/manga/${manga.id}`}>
      <div className="group relative rounded-xl overflow-hidden bg-card border border-border card-hover-effect cursor-pointer flex flex-col h-full">
        <div className="aspect-[2/3] w-full relative overflow-hidden bg-muted">
          {manga.coverImage ? (
            <img 
              src={manga.coverImage} 
              alt={manga.title} 
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">No Image</div>
          )}
          
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 group-hover:opacity-100 transition-opacity" />
          
          <div className="absolute top-2 right-2 flex flex-col gap-1 items-end">
            {manga.score && (
              <div className="flex items-center gap-1 bg-black/60 backdrop-blur-md text-yellow-400 text-xs font-bold px-2 py-1 rounded-md border border-white/10">
                <Star className="w-3 h-3 fill-current" />
                {manga.score}
              </div>
            )}
            {manga.type && (
              <div className="bg-accent/80 backdrop-blur-md text-white text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wide">
                {manga.type}
              </div>
            )}
          </div>

          {manga.latestChapter && (
            <div className="absolute bottom-2 left-2 right-2 flex items-center gap-1 bg-black/70 backdrop-blur-md text-gray-200 text-xs px-2 py-1 rounded-md border border-white/10">
              <Clock className="w-3 h-3 text-secondary" />
              <span className="truncate">Ch. {manga.latestChapter}</span>
            </div>
          )}
        </div>
        
        <div className="p-3 flex flex-col flex-1">
          <h3 className="font-semibold text-sm line-clamp-2 leading-tight group-hover:text-accent transition-colors">
            {manga.title}
          </h3>
          <div className="mt-auto pt-2 flex flex-wrap gap-1">
            {manga.genres?.slice(0, 2).map((g) => (
              <span key={g} className="text-[10px] text-muted-foreground bg-secondary/10 px-1.5 py-0.5 rounded-sm">
                {g}
              </span>
            ))}
          </div>
        </div>
      </div>
    </Link>
  );
}
