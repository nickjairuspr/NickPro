import { Link } from "wouter";
import { Star, BookOpen } from "lucide-react";
import type { MangaItem } from "@workspace/api-client-react";
import { motion } from "framer-motion";

interface MangaCardProps {
  manga: MangaItem;
  rank?: number;
}

export function MangaCard({ manga, rank }: MangaCardProps) {
  return (
    <Link href={`/manga/${manga.id}`}>
      <motion.div
        whileHover={{ y: -4 }}
        transition={{ type: "spring", stiffness: 400, damping: 25 }}
        className="group relative rounded-xl overflow-hidden bg-card border border-border cursor-pointer flex flex-col h-full card-flare"
        style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.4)" }}
      >
        {/* ── Cover image ── */}
        <div className="aspect-poster w-full relative overflow-hidden bg-muted">
          {manga.coverImage ? (
            <img
              src={manga.coverImage}
              alt={manga.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">
              No Image
            </div>
          )}

          {/* Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-70 group-hover:opacity-100 transition-opacity duration-300" />

          {/* Hover read button */}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div className="w-11 h-11 rounded-full bg-primary/90 flex items-center justify-center glow-green-sm">
              <BookOpen className="w-5 h-5 text-primary-foreground" />
            </div>
          </div>

          {/* Badges */}
          <div className="absolute top-2 right-2 flex flex-col gap-1 items-end">
            {manga.score && (
              <div className="flex items-center gap-1 bg-black/70 backdrop-blur-sm text-yellow-400 text-[10px] font-bold px-1.5 py-0.5 rounded-md border border-white/10">
                <Star className="w-2.5 h-2.5 fill-current" />
                {manga.score}
              </div>
            )}
            {manga.type && (
              <div className="bg-secondary/80 backdrop-blur-sm text-secondary-foreground text-[10px] font-bold px-1.5 py-0.5 rounded-md uppercase tracking-wide">
                {manga.type}
              </div>
            )}
          </div>

          {/* Latest chapter pill */}
          {manga.latestChapter && (
            <div className="absolute bottom-2 left-2 right-2 flex items-center gap-1 bg-black/70 backdrop-blur-sm text-gray-300 text-[10px] px-2 py-1 rounded-md border border-white/10 truncate">
              <BookOpen className="w-2.5 h-2.5 text-primary shrink-0" />
              <span className="truncate">Ch. {manga.latestChapter}</span>
            </div>
          )}

          {/* Rank */}
          {rank && rank <= 3 && (
            <div className="absolute top-2 left-2 w-6 h-6 rounded-md bg-primary flex items-center justify-center text-primary-foreground text-xs font-black glow-green-sm">
              {rank}
            </div>
          )}
        </div>

        {/* ── Info ── */}
        <div className="p-2.5 flex flex-col flex-1">
          <h3 className="font-semibold text-sm line-clamp-2 leading-tight text-foreground group-hover:text-primary transition-colors duration-200">
            {manga.title}
          </h3>
          {manga.genres && manga.genres.length > 0 && (
            <div className="mt-1.5 flex flex-wrap gap-1">
              {manga.genres.slice(0, 2).map((g) => (
                <span key={g} className="text-[9px] text-muted-foreground bg-secondary/8 border border-secondary/10 px-1.5 py-0.5 rounded-sm font-medium">
                  {g}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Hover border */}
        <div className="absolute inset-0 rounded-xl border border-primary/0 group-hover:border-primary/30 transition-all duration-300 pointer-events-none" />
      </motion.div>
    </Link>
  );
}
