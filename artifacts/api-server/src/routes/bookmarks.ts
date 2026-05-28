import { Router } from "express";
import crypto from "crypto";

const router = Router();

interface Bookmark {
  id: string;
  contentId: string;
  contentType: "anime" | "manga";
  title: string;
  coverImage: string | null;
  addedAt: string;
  progress: string | null;
}

const bookmarks = new Map<string, Bookmark>();

router.get("/", (_req, res) => {
  res.json({ data: Array.from(bookmarks.values()) });
});

router.post("/", (req, res) => {
  const { contentId, contentType, title, coverImage, progress } = req.body as {
    contentId?: string;
    contentType?: string;
    title?: string;
    coverImage?: string;
    progress?: string;
  };

  if (!contentId || !contentType || !title) {
    res.status(400).json({ error: "Missing required fields: contentId, contentType, title" });
    return;
  }
  if (contentType !== "anime" && contentType !== "manga") {
    res.status(400).json({ error: "contentType must be 'anime' or 'manga'" });
    return;
  }

  const existing = Array.from(bookmarks.values()).find(
    (b) => b.contentId === contentId && b.contentType === contentType,
  );
  if (existing) {
    res.status(201).json(existing);
    return;
  }

  const bookmark: Bookmark = {
    id: crypto.randomUUID(),
    contentId,
    contentType,
    title,
    coverImage: coverImage ?? null,
    addedAt: new Date().toISOString(),
    progress: progress ?? null,
  };
  bookmarks.set(bookmark.id, bookmark);
  res.status(201).json(bookmark);
});

router.delete("/:id", (req, res) => {
  const { id } = req.params;
  if (!bookmarks.has(id)) {
    res.status(404).json({ error: "Bookmark not found" });
    return;
  }
  bookmarks.delete(id);
  res.status(204).send();
});

export default router;
