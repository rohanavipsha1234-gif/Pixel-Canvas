import { Router } from "express";
import { db, wallpapersTable, usersTable, reactionsTable, favoritesTable, reportsTable } from "@workspace/db";
import { eq, desc, asc, sql, and, inArray, ilike, or } from "drizzle-orm";
import {
  CreateWallpaperBody,
  GetWallpaperParams,
  DeleteWallpaperParams,
  LikeWallpaperParams,
  DislikeWallpaperParams,
  RemoveReactionParams,
  DownloadWallpaperParams,
  FavoriteWallpaperParams,
  UnfavoriteWallpaperParams,
  ReportWallpaperParams,
  ReportWallpaperBody,
  GetRelatedWallpapersParams,
  ListWallpapersQueryParams,
  GetTrendingWallpapersQueryParams,
  GetFeaturedWallpapersQueryParams,
  GetRelatedWallpapersQueryParams,
} from "@workspace/api-zod";
import { requireAuth, optionalAuth, type AuthUser } from "../lib/auth";
import { multerUpload, processUploadedImage } from "../lib/upload";

const router = Router();

function getAuthUser(req: Parameters<typeof requireAuth>[0]) {
  return (req as typeof req & { user?: AuthUser }).user;
}

async function wallpaperToResponse(w: typeof wallpapersTable.$inferSelect, userId?: number) {
  const [uploader] = await db.select().from(usersTable).where(eq(usersTable.id, w.uploaderId)).limit(1);

  let userReaction: string | null = null;
  let isFavorited = false;

  if (userId) {
    const [reaction] = await db
      .select()
      .from(reactionsTable)
      .where(and(eq(reactionsTable.userId, userId), eq(reactionsTable.wallpaperId, w.id)))
      .limit(1);
    userReaction = reaction?.type ?? null;

    const [fav] = await db
      .select()
      .from(favoritesTable)
      .where(and(eq(favoritesTable.userId, userId), eq(favoritesTable.wallpaperId, w.id)))
      .limit(1);
    isFavorited = !!fav;
  }

  return {
    id: w.id,
    title: w.title,
    description: w.description,
    imageUrl: w.imageUrl,
    thumbnailUrl: w.thumbnailUrl,
    category: w.category,
    tags: w.tags,
    uploaderId: w.uploaderId,
    uploaderName: uploader?.username ?? "unknown",
    uploaderAvatarUrl: uploader?.avatarUrl ?? null,
    createdAt: w.createdAt.toISOString(),
    likeCount: w.likeCount,
    dislikeCount: w.dislikeCount,
    viewCount: w.viewCount,
    downloadCount: w.downloadCount,
    width: w.width,
    height: w.height,
    fileSize: w.fileSize,
    isFeatured: w.isFeatured,
    userReaction,
    isFavorited,
  };
}

// GET /wallpapers
router.get("/wallpapers", optionalAuth, async (req, res): Promise<void> => {
  const query = ListWallpapersQueryParams.safeParse(req.query);
  const page = (query.success ? query.data.page : undefined) ?? 1;
  const limit = (query.success ? query.data.limit : undefined) ?? 24;
  const sort = (query.success ? query.data.sort : undefined) ?? "newest";
  const category = query.success ? query.data.category : undefined;
  const orientation = query.success ? query.data.orientation : undefined;

  const offset = (page - 1) * limit;
  const conditions = [eq(wallpapersTable.isDeleted, false)];
  if (category) conditions.push(eq(wallpapersTable.category, category));

  let orderBy;
  switch (sort) {
    case "oldest": orderBy = asc(wallpapersTable.createdAt); break;
    case "most_downloaded": orderBy = desc(wallpapersTable.downloadCount); break;
    case "most_viewed": orderBy = desc(wallpapersTable.viewCount); break;
    case "most_liked": orderBy = desc(wallpapersTable.likeCount); break;
    case "trending": orderBy = desc(sql`${wallpapersTable.viewCount} + ${wallpapersTable.likeCount} * 3`); break;
    default: orderBy = desc(wallpapersTable.createdAt);
  }

  let dbQuery = db.select().from(wallpapersTable).where(and(...conditions));
  if (orientation === "landscape") {
    dbQuery = db.select().from(wallpapersTable).where(and(...conditions, sql`${wallpapersTable.width} > ${wallpapersTable.height}`));
  } else if (orientation === "portrait") {
    dbQuery = db.select().from(wallpapersTable).where(and(...conditions, sql`${wallpapersTable.height} > ${wallpapersTable.width}`));
  } else if (orientation === "square") {
    dbQuery = db.select().from(wallpapersTable).where(and(...conditions, sql`${wallpapersTable.width} = ${wallpapersTable.height}`));
  }

  const [wallpapers, countResult] = await Promise.all([
    db.select().from(wallpapersTable).where(and(...conditions)).orderBy(orderBy).limit(limit).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(wallpapersTable).where(and(...conditions)),
  ]);

  const userId = getAuthUser(req)?.id;
  const items = await Promise.all(wallpapers.map(w => wallpaperToResponse(w, userId)));

  res.json({ wallpapers: items, total: Number(countResult[0]?.count ?? 0), page, limit });
});

// POST /wallpapers/upload  — multipart file upload with auto-compression & thumbnail
router.post("/wallpapers/upload", requireAuth, multerUpload.single("image"), async (req, res): Promise<void> => {
  const user = getAuthUser(req)!;

  if (!req.file) {
    res.status(400).json({ error: "No image file provided" });
    return;
  }

  const { title, description, category, tags: tagsRaw } = req.body as Record<string, string>;
  if (!title?.trim() || !category?.trim()) {
    res.status(400).json({ error: "title and category are required" });
    return;
  }

  try {
    const processed = await processUploadedImage(req.file.buffer, req.file.mimetype);
    const baseUrl = `/api/uploads`;
    const imageUrl = `${baseUrl}/${processed.filename}`;
    const thumbnailUrl = `${baseUrl}/thumbs/${processed.thumbFilename}`;

    const tags = tagsRaw ? tagsRaw.split(",").map((t: string) => t.trim()).filter(Boolean) : [];

    const [wallpaper] = await db
      .insert(wallpapersTable)
      .values({
        title: title.trim(),
        description: description?.trim() ?? null,
        imageUrl,
        thumbnailUrl,
        category: category.trim(),
        tags,
        uploaderId: user.id,
        width: processed.width,
        height: processed.height,
        fileSize: processed.fileSize,
      })
      .returning();

    const response = await wallpaperToResponse(wallpaper, user.id);
    res.status(201).json(response);
  } catch (err: any) {
    console.error("Upload processing error:", err);
    res.status(500).json({ error: err.message ?? "Image processing failed" });
  }
});

// POST /wallpapers
router.post("/wallpapers", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateWallpaperBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const user = getAuthUser(req)!;
  const [wallpaper] = await db
    .insert(wallpapersTable)
    .values({ ...parsed.data, uploaderId: user.id })
    .returning();

  const response = await wallpaperToResponse(wallpaper, user.id);
  res.status(201).json(response);
});

// GET /wallpapers/trending
router.get("/wallpapers/trending", optionalAuth, async (req, res): Promise<void> => {
  const query = GetTrendingWallpapersQueryParams.safeParse(req.query);
  const limit = (query.success ? query.data.limit : undefined) ?? 12;

  const wallpapers = await db
    .select()
    .from(wallpapersTable)
    .where(eq(wallpapersTable.isDeleted, false))
    .orderBy(desc(sql`${wallpapersTable.viewCount} + ${wallpapersTable.likeCount} * 3`))
    .limit(limit);

  const userId = getAuthUser(req)?.id;
  const items = await Promise.all(wallpapers.map(w => wallpaperToResponse(w, userId)));
  res.json(items);
});

// GET /wallpapers/featured
router.get("/wallpapers/featured", optionalAuth, async (req, res): Promise<void> => {
  const query = GetFeaturedWallpapersQueryParams.safeParse(req.query);
  const limit = (query.success ? query.data.limit : undefined) ?? 12;

  const wallpapers = await db
    .select()
    .from(wallpapersTable)
    .where(and(eq(wallpapersTable.isDeleted, false), eq(wallpapersTable.isFeatured, true)))
    .orderBy(desc(wallpapersTable.createdAt))
    .limit(limit);

  const userId = getAuthUser(req)?.id;
  const items = await Promise.all(wallpapers.map(w => wallpaperToResponse(w, userId)));
  res.json(items);
});

// GET /wallpapers/:id
router.get("/wallpapers/:id", optionalAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw!, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [wallpaper] = await db
    .select()
    .from(wallpapersTable)
    .where(and(eq(wallpapersTable.id, id), eq(wallpapersTable.isDeleted, false)))
    .limit(1);

  if (!wallpaper) { res.status(404).json({ error: "Not found" }); return; }

  // Increment view count
  await db.update(wallpapersTable).set({ viewCount: wallpaper.viewCount + 1 }).where(eq(wallpapersTable.id, id));

  const userId = getAuthUser(req)?.id;
  const [uploader] = await db.select().from(usersTable).where(eq(usersTable.id, wallpaper.uploaderId)).limit(1);
  const base = await wallpaperToResponse({ ...wallpaper, viewCount: wallpaper.viewCount + 1 }, userId);

  res.json({
    ...base,
    uploader: uploader ? {
      id: uploader.id,
      username: uploader.username,
      avatarUrl: uploader.avatarUrl,
      bio: uploader.bio,
      createdAt: uploader.createdAt.toISOString(),
      uploadCount: 0,
      totalLikes: 0,
      totalDownloads: 0,
    } : null,
  });
});

// DELETE /wallpapers/:id
router.delete("/wallpapers/:id", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw!, 10);
  const user = getAuthUser(req)!;

  const [wallpaper] = await db.select().from(wallpapersTable).where(eq(wallpapersTable.id, id)).limit(1);
  if (!wallpaper) { res.status(404).json({ error: "Not found" }); return; }

  if (wallpaper.uploaderId !== user.id && user.role !== "admin" && user.role !== "moderator") {
    res.status(403).json({ error: "Forbidden" }); return;
  }

  await db.update(wallpapersTable).set({ isDeleted: true }).where(eq(wallpapersTable.id, id));
  res.status(204).send();
});

// POST /wallpapers/:id/like
router.post("/wallpapers/:id/like", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw!, 10);
  const user = getAuthUser(req)!;

  const [existing] = await db
    .select()
    .from(reactionsTable)
    .where(and(eq(reactionsTable.userId, user.id), eq(reactionsTable.wallpaperId, id)))
    .limit(1);

  if (existing) {
    if (existing.type === "like") {
      // Toggle off
      await db.delete(reactionsTable).where(eq(reactionsTable.id, existing.id));
      await db.update(wallpapersTable).set({ likeCount: sql`${wallpapersTable.likeCount} - 1` }).where(eq(wallpapersTable.id, id));
    } else {
      // Switch from dislike to like
      await db.update(reactionsTable).set({ type: "like" }).where(eq(reactionsTable.id, existing.id));
      await db.update(wallpapersTable).set({
        likeCount: sql`${wallpapersTable.likeCount} + 1`,
        dislikeCount: sql`${wallpapersTable.dislikeCount} - 1`,
      }).where(eq(wallpapersTable.id, id));
    }
  } else {
    await db.insert(reactionsTable).values({ userId: user.id, wallpaperId: id, type: "like" });
    await db.update(wallpapersTable).set({ likeCount: sql`${wallpapersTable.likeCount} + 1` }).where(eq(wallpapersTable.id, id));
  }

  const [updated] = await db.select().from(wallpapersTable).where(eq(wallpapersTable.id, id)).limit(1);
  const [reaction] = await db.select().from(reactionsTable).where(and(eq(reactionsTable.userId, user.id), eq(reactionsTable.wallpaperId, id))).limit(1);

  res.json({ likeCount: updated?.likeCount ?? 0, dislikeCount: updated?.dislikeCount ?? 0, userReaction: reaction?.type ?? null });
});

// POST /wallpapers/:id/dislike
router.post("/wallpapers/:id/dislike", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw!, 10);
  const user = getAuthUser(req)!;

  const [existing] = await db
    .select()
    .from(reactionsTable)
    .where(and(eq(reactionsTable.userId, user.id), eq(reactionsTable.wallpaperId, id)))
    .limit(1);

  if (existing) {
    if (existing.type === "dislike") {
      await db.delete(reactionsTable).where(eq(reactionsTable.id, existing.id));
      await db.update(wallpapersTable).set({ dislikeCount: sql`${wallpapersTable.dislikeCount} - 1` }).where(eq(wallpapersTable.id, id));
    } else {
      await db.update(reactionsTable).set({ type: "dislike" }).where(eq(reactionsTable.id, existing.id));
      await db.update(wallpapersTable).set({
        dislikeCount: sql`${wallpapersTable.dislikeCount} + 1`,
        likeCount: sql`${wallpapersTable.likeCount} - 1`,
      }).where(eq(wallpapersTable.id, id));
    }
  } else {
    await db.insert(reactionsTable).values({ userId: user.id, wallpaperId: id, type: "dislike" });
    await db.update(wallpapersTable).set({ dislikeCount: sql`${wallpapersTable.dislikeCount} + 1` }).where(eq(wallpapersTable.id, id));
  }

  const [updated] = await db.select().from(wallpapersTable).where(eq(wallpapersTable.id, id)).limit(1);
  const [reaction] = await db.select().from(reactionsTable).where(and(eq(reactionsTable.userId, user.id), eq(reactionsTable.wallpaperId, id))).limit(1);

  res.json({ likeCount: updated?.likeCount ?? 0, dislikeCount: updated?.dislikeCount ?? 0, userReaction: reaction?.type ?? null });
});

// DELETE /wallpapers/:id/reaction
router.delete("/wallpapers/:id/reaction", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw!, 10);
  const user = getAuthUser(req)!;

  const [existing] = await db
    .select()
    .from(reactionsTable)
    .where(and(eq(reactionsTable.userId, user.id), eq(reactionsTable.wallpaperId, id)))
    .limit(1);

  if (existing) {
    await db.delete(reactionsTable).where(eq(reactionsTable.id, existing.id));
    if (existing.type === "like") {
      await db.update(wallpapersTable).set({ likeCount: sql`${wallpapersTable.likeCount} - 1` }).where(eq(wallpapersTable.id, id));
    } else {
      await db.update(wallpapersTable).set({ dislikeCount: sql`${wallpapersTable.dislikeCount} - 1` }).where(eq(wallpapersTable.id, id));
    }
  }

  const [updated] = await db.select().from(wallpapersTable).where(eq(wallpapersTable.id, id)).limit(1);
  res.json({ likeCount: updated?.likeCount ?? 0, dislikeCount: updated?.dislikeCount ?? 0, userReaction: null });
});

// POST /wallpapers/:id/download
router.post("/wallpapers/:id/download", optionalAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw!, 10);

  const [wallpaper] = await db.select().from(wallpapersTable).where(eq(wallpapersTable.id, id)).limit(1);
  if (!wallpaper) { res.status(404).json({ error: "Not found" }); return; }

  await db.update(wallpapersTable).set({ downloadCount: sql`${wallpapersTable.downloadCount} + 1` }).where(eq(wallpapersTable.id, id));
  res.json({ downloadUrl: wallpaper.imageUrl, downloadCount: wallpaper.downloadCount + 1 });
});

// POST /wallpapers/:id/favorite
router.post("/wallpapers/:id/favorite", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw!, 10);
  const user = getAuthUser(req)!;

  const [existing] = await db
    .select()
    .from(favoritesTable)
    .where(and(eq(favoritesTable.userId, user.id), eq(favoritesTable.wallpaperId, id)))
    .limit(1);

  if (!existing) {
    await db.insert(favoritesTable).values({ userId: user.id, wallpaperId: id });
  }
  res.json({ success: true });
});

// DELETE /wallpapers/:id/favorite
router.delete("/wallpapers/:id/favorite", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw!, 10);
  const user = getAuthUser(req)!;

  await db.delete(favoritesTable).where(and(eq(favoritesTable.userId, user.id), eq(favoritesTable.wallpaperId, id)));
  res.json({ success: true });
});

// POST /wallpapers/:id/report
router.post("/wallpapers/:id/report", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw!, 10);
  const user = getAuthUser(req)!;
  const parsed = ReportWallpaperBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  await db.insert(reportsTable).values({
    wallpaperId: id,
    reporterId: user.id,
    reason: parsed.data.reason,
    description: parsed.data.description,
    status: "pending",
  });
  res.json({ success: true });
});

// GET /wallpapers/:id/related
router.get("/wallpapers/:id/related", optionalAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw!, 10);
  const query = GetRelatedWallpapersQueryParams.safeParse(req.query);
  const limit = (query.success ? query.data.limit : undefined) ?? 8;

  const [wallpaper] = await db.select().from(wallpapersTable).where(eq(wallpapersTable.id, id)).limit(1);
  if (!wallpaper) { res.json([]); return; }

  const related = await db
    .select()
    .from(wallpapersTable)
    .where(and(
      eq(wallpapersTable.category, wallpaper.category),
      eq(wallpapersTable.isDeleted, false),
      sql`${wallpapersTable.id} != ${id}`,
    ))
    .orderBy(desc(wallpapersTable.likeCount))
    .limit(limit);

  const userId = getAuthUser(req)?.id;
  const items = await Promise.all(related.map(w => wallpaperToResponse(w, userId)));
  res.json(items);
});

export default router;
