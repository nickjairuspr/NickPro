import { Link } from "wouter";
import { Star } from "lucide-react";
import type { AnimeItem } from "@workspace/api-client-react";

interface AnimeCardProps {
  anime: AnimeItem;
}

export function AnimeCard({ anime }: AnimeCardProps) {
  const imageUrl = anime.images?.jpg?.large_image_url || anime.images?.jpg?.image_url;
  
  return (
    <Link href={`/anime/${anime.mal_id}`}>
      <div className="group relative rounded-xl overflow-hidden bg-card border border-border card-hover-effect cursor-pointer flex flex-col h-full">
        <div className="aspect-[2/3] w-full relative overflow-hidden bg-muted">
          {imageUrl ? (
            <img 
              src={imageUrl} 
              alt={anime.title} 
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">No Image</div>
          )}
          
          {/* Gradients & Badges */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 group-hover:opacity-100 transition-opacity" />
          
          <div className="absolute top-2 right-2 flex flex-col gap-1 items-end">
            {anime.score && (
              <div className="flex items-center gap-1 bg-black/60 backdrop-blur-md text-yellow-400 text-xs font-bold px-2 py-1 rounded-md border border-white/10">
                <Star className="w-3 h-3 fill-current" />
                {anime.score}
              </div>
            )}
            {anime.type && (
              <div className="bg-primary/80 backdrop-blur-md text-white text-xs font-bold px-2 py-1 rounded-md">
                {anime.type}
              </div>
            )}
          </div>
        </div>
        
        <div className="p-3 flex flex-col flex-1">
          <h3 className="font-semibold text-sm line-clamp-2 leading-tight group-hover:text-primary transition-colors">
            {anime.title}
          </h3>
          <div className="mt-auto pt-2 flex flex-wrap gap-1">
            {anime.genres?.slice(0, 2).map((g) => (
              <span key={g.mal_id} className="text-[10px] text-muted-foreground bg-secondary/10 px-1.5 py-0.5 rounded-sm">
                {g.name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </Link>
  );
}
