import { Router } from "express";

const router = Router();

const ALLOWED_HOSTS = [
  "uploads.mangadex.org",
  "cmdxd98.ams3.cdn.digitaloceanspaces.com",
  "s5.mangadex.org",
  "s2.mangadex.org",
  "api.mangadex.org",
  "komiku.id",
  "komiku.org",
  "komikcast.io",
  "cdn.mangaku.web.id",
  "img.mangadex.org",
];

router.get("/", async (req, res) => {
  try {
    const targetUrl = String(req.query.url ?? "").trim();
    const referer = String(req.query.referer ?? "").trim();

    if (!targetUrl) {
      res.status(400).json({ error: "Missing url parameter" });
      return;
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(targetUrl);
    } catch {
      res.status(400).json({ error: "Invalid url" });
      return;
    }

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      res.status(400).json({ error: "Only http/https URLs are allowed" });
      return;
    }

    const isAllowed = ALLOWED_HOSTS.some(
      (host) => parsedUrl.hostname === host || parsedUrl.hostname.endsWith(`.${host}`),
    );
    if (!isAllowed) {
      res.status(403).json({ error: "Host not allowed" });
      return;
    }

    const headers: Record<string, string> = {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
      Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
      "Accept-Language": "en-US,en;q=0.9",
    };

    if (referer) {
      headers["Referer"] = referer;
      try {
        headers["Origin"] = new URL(referer).origin;
      } catch {
        // ignore invalid referer
      }
    }

    const upstream = await fetch(targetUrl, { headers });

    if (!upstream.ok) {
      res.status(upstream.status).json({ error: `Upstream error: ${upstream.status}` });
      return;
    }

    const contentType = upstream.headers.get("content-type") || "image/jpeg";
    const buffer = await upstream.arrayBuffer();

    res.setHeader("Content-Type", contentType);
    res.setHeader("Cache-Control", "public, max-age=86400");
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.status(200).send(Buffer.from(buffer));
  } catch (err) {
    req.log.error({ err }, "Image proxy error");
    res.status(500).json({ error: "Failed to fetch image" });
  }
});

export default router;
