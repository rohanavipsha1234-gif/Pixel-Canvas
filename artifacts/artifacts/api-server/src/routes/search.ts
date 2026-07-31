import { Router } from "express";
import { db, wallpapersTable, usersTable } from "@workspace/db";
import { eq, desc, sql, and, ilike, or } from "drizzle-orm";
import { SearchWallpapersQueryParams, GetSearchSuggestionsQueryParams } from "@workspace/api-zod";

const router = Router();

// GET /search
router.get("/search", async (req, res): Promise<void> => {
  const query = SearchWallpapersQueryParams.safeParse(req.query);
  if (!query.success) { res.status(400).json({ error: "Missing query param q" }); return; }

  const q = query.data.q;
  const page = query.data.page ?? 1;
  const category = query.data.category;
  const sort = query.data.sort ?? "newest";
  const limit = 24;
  const offset = (page - 1) * limit;

  const searchPattern = `%${q}%`;
  const conditions = [
    eq(wallpapersTable.isDeleted, false),
    or(
      ilike(wallpapersTable.title, searchPattern),
      ilike(wallpapersTable.category, searchPattern),
      sql`${wallpapersTable.tags}::text ilike ${searchPattern}`,
    ),
  ];
  if (category) conditions.push(eq(wallpapersTable.category, category));

  let orderBy;
  switch (sort) {
    case "most_downloaded": orderBy = desc(wallpapersTable.downloadCount); break;
    case "most_liked": orderBy = desc(wallpapersTable.likeCount); break;
    default: orderBy = desc(wallpapersTable.createdAt);
  }

  const [wallpapers, countResult] = await Promise.all([
    db.select().from(wallpapersTable).where(and(...(conditions as any[]))).orderBy(orderBy).limit(limit).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(wallpapersTable).where(and(...(conditions as any[]))),
  ]);

  const items = wallpapers.map(w => ({
    id: w.id,
    title: w.title,
    description: w.description,
    imageUrl: w.imageUrl,
    thumbnailUrl: w.thumbnailUrl,
    category: w.category,
    tags: w.tags,
    uploaderId: w.uploaderId,
    uploaderName: "unknown",
    uploaderAvatarUrl: null,
    createdAt: w.createdAt.toISOString(),
    likeCount: w.likeCount,
    dislikeCount: w.dislikeCount,
    viewCount: w.viewCount,
    downloadCount: w.downloadCount,
    width: w.width,
    height: w.height,
    fileSize: w.fileSize,
    isFeatured: w.isFeatured,
    userReaction: null,
    isFavorited: false,
  }));

  res.json({ wallpapers: items, total: Number(countResult[0]?.count ?? 0), page, limit });
});

// GET /search/suggestions
router.get("/search/suggestions", async (req, res): Promise<void> => {
  const query = GetSearchSuggestionsQueryParams.safeParse(req.query);
  if (!query.success) { res.json([]); return; }

  const q = query.data.q;
  if (!q || q.length < 2) { res.json([]); return; }

  const searchPattern = `%${q}%`;
  const results = await db
    .selectDistinct({ title: wallpapersTable.title })
    .from(wallpapersTable)
    .where(and(eq(wallpapersTable.isDeleted, false), ilike(wallpapersTable.title, searchPattern)))
    .limit(8);

  res.json(results.map(r => r.title));
});

export default router;
