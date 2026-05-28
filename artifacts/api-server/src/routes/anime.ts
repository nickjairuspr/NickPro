import { Router } from "express";

const router = Router();

const JIKAN_BASE = "https://api.jikan.moe/v4";

async function jikanFetch(path: string): Promise<unknown> {
  const res = await fetch(`${JIKAN_BASE}${path}`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error(`Jikan API error: ${res.status} ${res.statusText}`);
  }
  return res.json();
}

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
    trailer: item.trailer ?? null,
    studios: item.studios ?? [],
    background: item.background ?? null,
    duration: item.duration ?? null,
    source: item.source ?? null,
    members: item.members ?? null,
  };
}

router.get("/trending", async (req, res) => {
  try {
    const page = Math.max(1, parseInt(String(req.query.page ?? "1")));
    const limit = Math.min(25, Math.max(1, parseInt(String(req.query.limit ?? "20"))));
    const data = (await jikanFetch(`/top/anime?type=tv&page=${page}&limit=${limit}`)) as {
      data: Record<string, unknown>[];
      pagination: Record<string, unknown>;
    };
    res.json({
      data: data.data.map(normalizeAnimeItem),
      pagination: {
        currentPage: (data.pagination as { current_page?: number }).current_page ?? page,
        hasNextPage: (data.pagination as { has_next_page?: boolean }).has_next_page ?? false,
        total: (data.pagination as { items?: { total?: number } }).items?.total ?? null,
        lastPage: (data.pagination as { last_visible_page?: number }).last_visible_page ?? null,
      },
    });
  } catch (err) {
    req.log.error({ err }, "Failed to fetch trending anime");
    res.status(500).json({ error: "Failed to fetch trending anime" });
  }
});

router.get("/popular", async (req, res) => {
  try {
    const page = Math.max(1, parseInt(String(req.query.page ?? "1")));
    const limit = Math.min(25, Math.max(1, parseInt(String(req.query.limit ?? "20"))));
    const data = (await jikanFetch(
      `/anime?order_by=popularity&sort=asc&page=${page}&limit=${limit}&sfw=true`,
    )) as {
      data: Record<string, unknown>[];
      pagination: Record<string, unknown>;
    };
    res.json({
      data: data.data.map(normalizeAnimeItem),
      pagination: {
        currentPage: (data.pagination as { current_page?: number }).current_page ?? page,
        hasNextPage: (data.pagination as { has_next_page?: boolean }).has_next_page ?? false,
        total: (data.pagination as { items?: { total?: number } }).items?.total ?? null,
        lastPage: (data.pagination as { last_visible_page?: number }).last_visible_page ?? null,
      },
    });
  } catch (err) {
    req.log.error({ err }, "Failed to fetch popular anime");
    res.status(500).json({ error: "Failed to fetch popular anime" });
  }
});

router.get("/recent", async (req, res) => {
  try {
    const page = Math.max(1, parseInt(String(req.query.page ?? "1")));
    const limit = Math.min(25, Math.max(1, parseInt(String(req.query.limit ?? "20"))));
    const data = (await jikanFetch(
      `/anime?order_by=start_date&sort=desc&page=${page}&limit=${limit}&sfw=true&status=airing`,
    )) as {
      data: Record<string, unknown>[];
      pagination: Record<string, unknown>;
    };
    res.json({
      data: data.data.map(normalizeAnimeItem),
      pagination: {
        currentPage: (data.pagination as { current_page?: number }).current_page ?? page,
        hasNextPage: (data.pagination as { has_next_page?: boolean }).has_next_page ?? false,
        total: (data.pagination as { items?: { total?: number } }).items?.total ?? null,
        lastPage: (data.pagination as { last_visible_page?: number }).last_visible_page ?? null,
      },
    });
  } catch (err) {
    req.log.error({ err }, "Failed to fetch recent anime");
    res.status(500).json({ error: "Failed to fetch recent anime" });
  }
});

router.get("/search", async (req, res) => {
  try {
    const q = String(req.query.q ?? "").trim();
    if (!q) {
      res.status(400).json({ error: "Missing query parameter 'q'" });
      return;
    }
    const page = Math.max(1, parseInt(String(req.query.page ?? "1")));
    const genre = req.query.genre ? `&genres=${req.query.genre}` : "";
    const data = (await jikanFetch(
      `/anime?q=${encodeURIComponent(q)}&page=${page}&sfw=true${genre}`,
    )) as {
      data: Record<string, unknown>[];
      pagination: Record<string, unknown>;
    };
    res.json({
      data: data.data.map(normalizeAnimeItem),
      pagination: {
        currentPage: (data.pagination as { current_page?: number }).current_page ?? page,
        hasNextPage: (data.pagination as { has_next_page?: boolean }).has_next_page ?? false,
        total: (data.pagination as { items?: { total?: number } }).items?.total ?? null,
        lastPage: (data.pagination as { last_visible_page?: number }).last_visible_page ?? null,
      },
    });
  } catch (err) {
    req.log.error({ err }, "Failed to search anime");
    res.status(500).json({ error: "Failed to search anime" });
  }
});

router.get("/genres", async (req, res) => {
  try {
    const data = (await jikanFetch("/genres/anime")) as {
      data: { mal_id: number; name: string; count: number }[];
    };
    res.json({
      data: data.data.map((g) => ({
        id: g.mal_id,
        name: g.name,
        count: g.count ?? null,
      })),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to fetch anime genres");
    res.status(500).json({ error: "Failed to fetch anime genres" });
  }
});

router.get("/genre/:genreId", async (req, res) => {
  try {
    const genreId = parseInt(req.params.genreId);
    if (isNaN(genreId)) {
      res.status(400).json({ error: "Invalid genre ID" });
      return;
    }
    const page = Math.max(1, parseInt(String(req.query.page ?? "1")));
    const data = (await jikanFetch(
      `/anime?genres=${genreId}&page=${page}&order_by=score&sort=desc&sfw=true`,
    )) as {
      data: Record<string, unknown>[];
      pagination: Record<string, unknown>;
    };
    res.json({
      data: data.data.map(normalizeAnimeItem),
      pagination: {
        currentPage: (data.pagination as { current_page?: number }).current_page ?? page,
        hasNextPage: (data.pagination as { has_next_page?: boolean }).has_next_page ?? false,
        total: (data.pagination as { items?: { total?: number } }).items?.total ?? null,
        lastPage: (data.pagination as { last_visible_page?: number }).last_visible_page ?? null,
      },
    });
  } catch (err) {
    req.log.error({ err }, "Failed to fetch anime by genre");
    res.status(500).json({ error: "Failed to fetch anime by genre" });
  }
});

router.get("/:id/episodes", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) { res.status(400).json({ error: "Invalid anime ID" }); return; }
    const page = Math.max(1, parseInt(String(req.query.page ?? "1")));
    const data = (await jikanFetch(`/anime/${id}/episodes?page=${page}`)) as {
      data: Record<string, unknown>[];
      pagination: Record<string, unknown>;
    };
    res.json({
      data: (data.data || []).map((ep) => ({
        mal_id: ep.mal_id,
        title: ep.title ?? null,
        episode: ep.episode ?? null,
        aired: ep.aired ?? null,
        score: ep.score ?? null,
        filler: ep.filler ?? null,
        recap: ep.recap ?? null,
      })),
      pagination: {
        currentPage: (data.pagination as { current_page?: number }).current_page ?? page,
        hasNextPage: (data.pagination as { has_next_page?: boolean }).has_next_page ?? false,
        total: (data.pagination as { items?: { total?: number } }).items?.total ?? null,
        lastPage: (data.pagination as { last_visible_page?: number }).last_visible_page ?? null,
      },
    });
  } catch (err) {
    req.log.error({ err }, "Failed to fetch anime episodes");
    res.status(500).json({ error: "Failed to fetch anime episodes" });
  }
});

router.get("/:id/characters", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) { res.status(400).json({ error: "Invalid anime ID" }); return; }
    const data = (await jikanFetch(`/anime/${id}/characters`)) as {
      data: Record<string, unknown>[];
    };
    res.json({ data: data.data || [] });
  } catch (err) {
    req.log.error({ err }, "Failed to fetch anime characters");
    res.status(500).json({ error: "Failed to fetch anime characters" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) { res.status(400).json({ error: "Invalid anime ID" }); return; }
    const data = (await jikanFetch(`/anime/${id}/full`)) as {
      data: Record<string, unknown>;
    };
    if (!data.data) {
      res.status(404).json({ error: "Anime not found" });
      return;
    }
    res.json(normalizeAnimeItem(data.data));
  } catch (err) {
    req.log.error({ err }, "Failed to fetch anime details");
    res.status(500).json({ error: "Failed to fetch anime details" });
  }
});

export default router;
