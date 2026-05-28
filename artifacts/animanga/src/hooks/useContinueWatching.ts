import { useLocalStorage } from "./useLocalStorage";

export interface WatchProgress {
  animeId: number;
  episodeId: number;
  episodeNumber: number;
  title: string;
  coverImage: string;
  watchedAt: number;
}

export interface ReadProgress {
  mangaId: string;
  chapterId: string;
  chapterNumber: string;
  title: string;
  coverImage: string;
  readAt: number;
}

const MAX_CONTINUE_WATCHING = 12;
const MAX_CONTINUE_READING = 12;

export function useContinueWatching() {
  const [items, setItems] = useLocalStorage<WatchProgress[]>("cw_anime", []);

  const addProgress = (progress: WatchProgress) => {
    setItems((prev) => {
      const filtered = prev.filter((p) => p.animeId !== progress.animeId);
      return [progress, ...filtered].slice(0, MAX_CONTINUE_WATCHING);
    });
  };

  const removeProgress = (animeId: number) => {
    setItems((prev) => prev.filter((p) => p.animeId !== animeId));
  };

  const getProgress = (animeId: number) => {
    return items.find((p) => p.animeId === animeId) ?? null;
  };

  return { items, addProgress, removeProgress, getProgress };
}

export function useContinueReading() {
  const [items, setItems] = useLocalStorage<ReadProgress[]>("cw_manga", []);

  const addProgress = (progress: ReadProgress) => {
    setItems((prev) => {
      const filtered = prev.filter((p) => p.mangaId !== progress.mangaId);
      return [progress, ...filtered].slice(0, MAX_CONTINUE_READING);
    });
  };

  const removeProgress = (mangaId: string) => {
    setItems((prev) => prev.filter((p) => p.mangaId !== mangaId));
  };

  const getProgress = (mangaId: string) => {
    return items.find((p) => p.mangaId === mangaId) ?? null;
  };

  return { items, addProgress, removeProgress, getProgress };
}
