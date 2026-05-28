import { Router } from "express";

const router = Router();

const MANGADEX_BASE = "https://api.mangadex.org";

async function mdFetch(path: string): Promise<unknown> {
  const res = await fetch(`${MANGADEX_BASE}${path}`, {
    headers: {
      Accept: "application/json",
      "User-Agent": "AniMangaHub/1.0",
    },
  });
  if (!res.ok) {
    throw new Error(`MangaDex API error: ${res.status} ${res.statusText}`);
  }
  return res.json();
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

function getLocalizedString(
  localizable: Record<string, string> | undefined,
  fallback = "",
): string {
  if (!localizable) return fallback;
  return (
    localizable["en"] ||
    localizable["ja"] ||
    Object.values(localizable)[0] ||
    fallback
  );
}

function normalizeManga(manga: {
  id: string;
  attributes: {
    title?: Record<string, string>;
    description?: Record<string, string>;
    status?: string;
    publicationDemographic?: string;
    year?: number;
    rating?: { average?: number; bayesian?: number };
    tags?: Array<{
      attributes: { name: Record<string, string>; group: string };
    }>;
    lastChapter?: string;
    lastVolume?: string;
    latestUploadedChapter?: string;
    originalLanguage?: string;
  };
  relationships: Array<{ type: string; attributes?: Record<string, unknown> }>;
}) {
  const attrs = manga.attributes;
  const mangaType = attrs.originalLanguage === "ko"
    ? "manhwa"
    : attrs.originalLanguage === "zh" || attrs.originalLanguage === "zh-hk"
      ? "manhua"
      : "manga";

  const genres = (attrs.tags || [])
    .filter((t) => t.attributes.group === "genre")
    .map((t) => getLocalizedString(t.attributes.name));

  const tags = (attrs.tags || [])
    .filter((t) => t.attributes.group === "theme")
    .map((t) => getLocalizedString(t.attributes.name));

  const authors = manga.relationships
    .filter((r) => r.type === "author")
    .map((r) => {
      const attr = r.attributes as { name?: string } | undefined;
      return attr?.name ?? "Unknown";
    });

  return {
    id: manga.id,
    title: getLocalizedString(attrs.title),
    coverImage: getCoverUrl(manga.id, manga.relationships as Array<{ type: string; attributes?: { fileName?: string } }>),
    score: attrs.rating?.bayesian ? Math.round(attrs.rating.bayesian * 10) / 10 : null,
    chapters: attrs.lastChapter ? parseInt(attrs.lastChapter) || null : null,
    status: attrs.status ?? null,
    type: mangaType,
    genres,
    tags,
    authors,
    description: getLocalizedString(attrs.description),
    year: attrs.year ?? null,
    latestChapter: attrs.lastChapter ?? null,
    latestChapterDate: null,
  };
}

router.get("/trending", async (req, res) => {
  try {
    const page = Math.max(1, parseInt(String(req.query.page ?? "1")));
    const limit = Math.min(25, Math.max(1, parseInt(String(req.query.limit ?? "20"))));
    const offset = (page - 1) * limit;
    const rawData = (await mdFetch(
      `/manga?limit=${limit}&offset=${offset}&order[followedCount]=desc&includes[]=cover_art&includes[]=author&contentRating[]=safe&contentRating[]=suggestive`,
    )) as unknown as { data: Parameters<typeof normalizeManga>[0][]; total: number };
    res.json({
      data: rawData.data.map(normalizeManga),
      pagination: {
        currentPage: page,
        hasNextPage: offset + limit < rawData.total,
        total: rawData.total,
        lastPage: Math.ceil(rawData.total / limit),
      },
    });
  } catch (err) {
    req.log.error({ err }, "Failed to fetch trending manga");
    res.status(500).json({ error: "Failed to fetch trending manga" });
  }
});

router.get("/popular", async (req, res) => {
  try {
    const page = Math.max(1, parseInt(String(req.query.page ?? "1")));
    const limit = Math.min(25, Math.max(1, parseInt(String(req.query.limit ?? "20"))));
    const offset = (page - 1) * limit;
    const data = (await mdFetch(
      `/manga?limit=${limit}&offset=${offset}&order[rating]=desc&includes[]=cover_art&includes[]=author&contentRating[]=safe&contentRating[]=suggestive`,
    )) as { data: Parameters<typeof normalizeManga>[0][]; total: number };
    res.json({
      data: data.data.map(normalizeManga),
      pagination: {
        currentPage: page,
        hasNextPage: offset + limit < data.total,
        total: data.total,
        lastPage: Math.ceil(data.total / limit),
      },
    });
  } catch (err) {
    req.log.error({ err }, "Failed to fetch popular manga");
    res.status(500).json({ error: "Failed to fetch popular manga" });
  }
});

router.get("/recent", async (req, res) => {
  try {
    const page = Math.max(1, parseInt(String(req.query.page ?? "1")));
    const limit = Math.min(25, Math.max(1, parseInt(String(req.query.limit ?? "20"))));
    const offset = (page - 1) * limit;
    const data = (await mdFetch(
      `/manga?limit=${limit}&offset=${offset}&order[latestUploadedChapter]=desc&includes[]=cover_art&includes[]=author&contentRating[]=safe&contentRating[]=suggestive`,
    )) as { data: Parameters<typeof normalizeManga>[0][]; total: number };
    res.json({
      data: data.data.map(normalizeManga),
      pagination: {
        currentPage: page,
        hasNextPage: offset + limit < data.total,
        total: data.total,
        lastPage: Math.ceil(data.total / limit),
      },
    });
  } catch (err) {
    req.log.error({ err }, "Failed to fetch recent manga");
    res.status(500).json({ error: "Failed to fetch recent manga" });
  }
});

router.get("/search", async (req, res) => {
  try {
    const q = String(req.query.q ?? "").trim();
    if (!q) { res.status(400).json({ error: "Missing query parameter 'q'" }); return; }
    const page = Math.max(1, parseInt(String(req.query.page ?? "1")));
    const limit = 20;
    const offset = (page - 1) * limit;
    const typeParam =
      req.query.type === "manhwa"
        ? "&originalLanguage[]=ko"
        : req.query.type === "manhua"
          ? "&originalLanguage[]=zh"
          : "";
    const data = (await mdFetch(
      `/manga?title=${encodeURIComponent(q)}&limit=${limit}&offset=${offset}&includes[]=cover_art&includes[]=author&contentRating[]=safe&contentRating[]=suggestive${typeParam}`,
    )) as { data: Parameters<typeof normalizeManga>[0][]; total: number };
    res.json({
      data: data.data.map(normalizeManga),
      pagination: {
        currentPage: page,
        hasNextPage: offset + limit < data.total,
        total: data.total,
        lastPage: Math.ceil(data.total / limit),
      },
    });
  } catch (err) {
    req.log.error({ err }, "Failed to search manga");
    res.status(500).json({ error: "Failed to search manga" });
  }
});

router.get("/genres", async (_req, res) => {
  const genres = [
    { id: 1, name: "Action" },
    { id: 2, name: "Adventure" },
    { id: 3, name: "Comedy" },
    { id: 4, name: "Drama" },
    { id: 5, name: "Fantasy" },
    { id: 6, name: "Horror" },
    { id: 7, name: "Mystery" },
    { id: 8, name: "Romance" },
    { id: 9, name: "Sci-Fi" },
    { id: 10, name: "Slice of Life" },
    { id: 11, name: "Sports" },
    { id: 12, name: "Supernatural" },
    { id: 13, name: "Thriller" },
    { id: 14, name: "Psychological" },
    { id: 15, name: "Mecha" },
    { id: 16, name: "School Life" },
    { id: 17, name: "Isekai" },
    { id: 18, name: "Historical" },
  ];
  res.json({ data: genres });
});

router.get("/chapter/:chapterId/pages", async (req, res) => {
  try {
    const { chapterId } = req.params;
    const [chapterData, pagesData] = await Promise.all([
      mdFetch(`/chapter/${chapterId}`) as Promise<{
        data: {
          id: string;
          attributes: {
            chapter?: string;
            title?: string;
            translatedLanguage?: string;
            relationships?: Array<{ type: string; id: string }>;
          };
          relationships?: Array<{ type: string; id: string }>;
        };
      }>,
      mdFetch(`/at-home/server/${chapterId}`) as Promise<{
        baseUrl: string;
        chapter: { hash: string; data: string[]; dataSaver: string[] };
      }>,
    ]);

    const { baseUrl, chapter } = pagesData;
    const pages = chapter.data.map((filename: string, index: number) => {
      const url = `${baseUrl}/data/${chapter.hash}/${filename}`;
      const proxiedUrl = `/api/image-proxy?url=${encodeURIComponent(url)}&referer=https://mangadex.org`;
      return { page: index + 1, url, proxiedUrl };
    });

    const chAttr = chapterData.data.attributes;
    const mangaRel = chapterData.data.relationships?.find((r: { type: string; id: string }) => r.type === "manga");

    res.json({
      chapter: {
        id: chapterId,
        chapter: chAttr.chapter ?? "0",
        title: chAttr.title ?? null,
        mangaId: mangaRel?.id ?? null,
        mangaTitle: null,
      },
      data: pages,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to fetch chapter pages");
    res.status(500).json({ error: "Failed to fetch chapter pages" });
  }
});

router.get("/:id/chapters", async (req, res) => {
  try {
    const { id } = req.params;
    const page = Math.max(1, parseInt(String(req.query.page ?? "1")));
    const limit = 100;
    const offset = (page - 1) * limit;
    const data = (await mdFetch(
      `/manga/${id}/feed?translatedLanguage[]=en&order[chapter]=desc&limit=${limit}&offset=${offset}&contentRating[]=safe&contentRating[]=suggestive&excludedGroups[]=`,
    )) as {
      data: Array<{
        id: string;
        attributes: {
          chapter?: string;
          title?: string;
          publishAt?: string;
          pages?: number;
          translatedLanguage?: string;
        };
      }>;
      total: number;
    };
    const chapters = data.data
      .filter((c) => c.attributes.translatedLanguage === "en")
      .map((c) => ({
        id: c.id,
        chapter: c.attributes.chapter ?? "0",
        title: c.attributes.title ?? null,
        publishedAt: c.attributes.publishAt ?? null,
        pages: c.attributes.pages ?? null,
      }));
    res.json({
      data: chapters,
      pagination: {
        currentPage: page,
        hasNextPage: offset + limit < data.total,
        total: data.total,
        lastPage: Math.ceil(data.total / limit),
      },
    });
  } catch (err) {
    req.log.error({ err }, "Failed to fetch manga chapters");
    res.status(500).json({ error: "Failed to fetch manga chapters" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const data = (await mdFetch(
      `/manga/${id}?includes[]=cover_art&includes[]=author&includes[]=artist`,
    )) as {
      data: Parameters<typeof normalizeManga>[0] & {
        attributes: {
          altTitles?: Array<Record<string, string>>;
          links?: Record<string, string>;
        };
      };
    };
    if (!data.data) { res.status(404).json({ error: "Manga not found" }); return; }
    const normalized = normalizeManga(data.data);
    const altTitles = (data.data.attributes.altTitles || [])
      .map((t) => Object.values(t)[0])
      .filter(Boolean)
      .slice(0, 5);
    res.json({
      ...normalized,
      altTitles,
      links: data.data.attributes.links ?? {},
    });
  } catch (err) {
    req.log.error({ err }, "Failed to fetch manga details");
    res.status(500).json({ error: "Failed to fetch manga details" });
  }
});

export default router;
