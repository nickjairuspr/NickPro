import { Router } from "express";

const router = Router();

const JIKAN_BASE = "https://api.jikan.moe/v4";
const MANGADEX_BASE = "https://api.mangadex.org";

async function jikanSearch(q: string) {
  const res = await fetch(`${JIKAN_BASE}/anime?q=${encodeURIComponent(q)}&limit=10&sfw=true`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) return [];
  const data = (await res.json()) as { data?: Record<string, unknown>[] };
  return (data.data || []).map((item) => ({
    id: String(item.mal_id),
    title: String(item.title || ""),
    coverImage: ((item.images as Record<string, Record<string, string>>)?.jpg?.image_url) ?? "",
    type: String(item.type || "TV"),
    contentType: "anime" as const,
    score: (item.score as number) ?? null,
    genres: ((item.genres as Array<{ name: string }>) || []).map((g) => g.name),
  }));
}

async function mangadexSearch(q: string) {
  const res = await fetch(
    `${MANGADEX_BASE}/manga?title=${encodeURIComponent(q)}&limit=10&includes[]=cover_art&contentRating[]=safe&contentRating[]=suggestive`,
    { headers: { Accept: "application/json", "User-Agent": "AniMangaHub/1.0" } },
  );
  if (!res.ok) return [];
  const data = (await res.json()) as {
    data?: Array<{
      id: string;
      attributes: {
        title?: Record<string, string>;
        originalLanguage?: string;
        rating?: { bayesian?: number };
        tags?: Array<{ attributes: { name: Record<string, string>; group: string } }>;
      };
      relationships: Array<{ type: string; attributes?: { fileName?: string } }>;
    }>;
  };
  return (data.data || []).map((manga) => {
    const attrs = manga.attributes;
    const title =
      attrs.title?.["en"] ||
      attrs.title?.["ja"] ||
      Object.values(attrs.title || {})[0] ||
      "Unknown";
    const cover = manga.relationships.find((r) => r.type === "cover_art");
    const coverImage = cover?.attributes?.fileName
      ? `https://uploads.mangadex.org/covers/${manga.id}/${cover.attributes.fileName}.256.jpg`
      : "";
    const mangaType =
      attrs.originalLanguage === "ko"
        ? "Manhwa"
        : attrs.originalLanguage === "zh"
          ? "Manhua"
          : "Manga";
    const genres = (attrs.tags || [])
      .filter((t) => t.attributes.group === "genre")
      .map((t) => t.attributes.name["en"] || Object.values(t.attributes.name)[0]);
    return {
      id: manga.id,
      title,
      coverImage,
      type: mangaType,
      contentType: "manga" as const,
      score: attrs.rating?.bayesian ? Math.round(attrs.rating.bayesian * 10) / 10 : null,
      genres,
    };
  });
}

router.get("/", async (req, res) => {
  try {
    const q = String(req.query.q ?? "").trim();
    if (!q) { res.status(400).json({ error: "Missing query parameter 'q'" }); return; }
    const type = String(req.query.type ?? "all");

    let animeResults: ReturnType<typeof jikanSearch> extends Promise<infer T> ? T : never = [];
    let mangaResults: ReturnType<typeof mangadexSearch> extends Promise<infer T> ? T : never = [];

    if (type === "all" || type === "anime") {
      animeResults = await jikanSearch(q);
    }
    if (type === "all" || type === "manga") {
      mangaResults = await mangadexSearch(q);
    }

    const combined = [...animeResults, ...mangaResults];
    res.json({ data: combined, total: combined.length });
  } catch (err) {
    req.log.error({ err }, "Failed to search");
    res.status(500).json({ error: "Failed to search" });
  }
});

export default router;
