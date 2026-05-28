import { Router } from "express";

const router = Router();

const JIKAN_BASE = "https://api.jikan.moe/v4";
const MANGADEX_BASE = "https://api.mangadex.org";

function normalizeAnimeItem(item: Record<string, unknown>) {
  return {
    mal_id: item.mal_id,
    title: item.title,
    title_english: item.title_english ?? null,
    images: item.images,
    score: item.score ?? null,
    episodes: item.episodes ?? null,
    status: item.status ?? null,
    type: item.type ?? null,
    genres: item.genres ?? [],
    synopsis: item.synopsis ?? null,
    aired: item.aired ?? null,
    year: item.year ?? null,
    rating: item.rating ?? null,
    popularity: item.popularity ?? null,
  };
}

function getCoverUrl(
  mangaId: string,
  relationships: Array<{ type: string; attributes?: { fileName?: string } }>,
): string {
  const cover = relationships.find((r) => r.type === "cover_art");
  if (cover?.attributes?.fileName) {
    return `https://uploads.mangadex.org/covers/${mangaId}/${cover.attributes.fileName}.512.jpg`;
  }
  return `https://placehold.co/400x600/1a1a2e/ffffff?text=No+Cover`;
}

function normalizeMangaItem(manga: {
  id: string;
  attributes: {
    title?: Record<string, string>;
    description?: Record<string, string>;
    status?: string;
    year?: number;
    lastChapter?: string;
    originalLanguage?: string;
    rating?: { bayesian?: number };
    tags?: Array<{ attributes: { name: Record<string, string>; group: string } }>;
  };
  relationships: Array<{ type: string; attributes?: { fileName?: string } }>;
}) {
  const attrs = manga.attributes;
  const title =
    attrs.title?.["en"] || attrs.title?.["ja"] || Object.values(attrs.title || {})[0] || "Unknown";
  const genres = (attrs.tags || [])
    .filter((t) => t.attributes.group === "genre")
    .map((t) => t.attributes.name["en"] || Object.values(t.attributes.name)[0]);
  const mangaType =
    attrs.originalLanguage === "ko"
      ? "manhwa"
      : attrs.originalLanguage === "zh"
        ? "manhua"
        : "manga";
  return {
    id: manga.id,
    title,
    coverImage: getCoverUrl(manga.id, manga.relationships),
    score: attrs.rating?.bayesian ? Math.round(attrs.rating.bayesian * 10) / 10 : null,
    chapters: attrs.lastChapter ? parseInt(attrs.lastChapter) || null : null,
    status: attrs.status ?? null,
    type: mangaType,
    genres,
    description: attrs.description?.["en"] ?? null,
    year: attrs.year ?? null,
    latestChapter: attrs.lastChapter ?? null,
    latestChapterDate: null,
  };
}

router.get("/", async (req, res) => {
  try {
    const [jikanTrending, jikanPopular, mdRecent, mdTrending] = await Promise.allSettled([
      fetch(`${JIKAN_BASE}/top/anime?type=tv&limit=10`)
        .then((r) => r.json())
        .then((d: { data?: Record<string, unknown>[] }) => d.data || []),
      fetch(`${JIKAN_BASE}/anime?order_by=popularity&sort=asc&limit=10&sfw=true`)
        .then((r) => r.json())
        .then((d: { data?: Record<string, unknown>[] }) => d.data || []),
      fetch(
        `${MANGADEX_BASE}/manga?limit=12&order[latestUploadedChapter]=desc&includes[]=cover_art&contentRating[]=safe&contentRating[]=suggestive`,
      )
        .then((r) => r.json())
        .then(
          (d: { data?: Parameters<typeof normalizeMangaItem>[0][] }) => d.data || [],
        ),
      fetch(
        `${MANGADEX_BASE}/manga?limit=12&order[followedCount]=desc&includes[]=cover_art&contentRating[]=safe&contentRating[]=suggestive`,
      )
        .then((r) => r.json())
        .then(
          (d: { data?: Parameters<typeof normalizeMangaItem>[0][] }) => d.data || [],
        ),
    ]);

    res.json({
      trendingAnime:
        jikanTrending.status === "fulfilled"
          ? (jikanTrending.value as Record<string, unknown>[]).map(normalizeAnimeItem)
          : [],
      popularAnime:
        jikanPopular.status === "fulfilled"
          ? (jikanPopular.value as Record<string, unknown>[]).map(normalizeAnimeItem)
          : [],
      recentManga:
        mdRecent.status === "fulfilled"
          ? (mdRecent.value as Parameters<typeof normalizeMangaItem>[0][]).map(normalizeMangaItem)
          : [],
      trendingManga:
        mdTrending.status === "fulfilled"
          ? (mdTrending.value as Parameters<typeof normalizeMangaItem>[0][]).map(normalizeMangaItem)
          : [],
    });
  } catch (err) {
    req.log.error({ err }, "Failed to fetch homepage data");
    res.status(500).json({ error: "Failed to fetch homepage data" });
  }
});

export default router;
