import { Router } from "express";
import { db, wallpapersTable, categoriesTable } from "@workspace/db";
import { eq, desc, sql, and } from "drizzle-orm";
import { GetCategoryQueryParams } from "@workspace/api-zod";

const router = Router();

const CATEGORIES = [
  { name: "Anime", slug: "anime" },
  { name: "Gaming", slug: "gaming" },
  { name: "Nature", slug: "nature" },
  { name: "Cars", slug: "cars" },
  { name: "Technology", slug: "technology" },
  { name: "Movies", slug: "movies" },
  { name: "TV Shows", slug: "tv-shows" },
  { name: "Minimalist", slug: "minimalist" },
  { name: "Space", slug: "space" },
  { name: "Cyberpunk", slug: "cyberpunk" },
  { name: "Abstract", slug: "abstract" },
  { name: "Architecture", slug: "architecture" },
  { name: "Animals", slug: "animals" },
  { name: "Sports", slug: "sports" },
  { name: "Photography", slug: "photography" },
  { name: "Others", slug: "others" },
];

// GET /categories
router.get("/categories", async (req, res): Promise<void> => {
  const counts = await db
    .select({ category: wallpapersTable.category, count: sql<number>`count(*)` })
    .from(wallpapersTable)
    .where(eq(wallpapersTable.isDeleted, false))
    .groupBy(wallpapersTable.category);

  const countMap = new Map(counts.map(c => [c.category, Number(c.count)]));

  // Get a thumbnail for each category
  const thumbs = await Promise.all(
    CATEGORIES.map(async (cat) => {
      const [sample] = await db
        .select({ thumbnailUrl: wallpapersTable.thumbnailUrl })
        .from(wallpapersTable)
        .where(and(eq(wallpapersTable.category, cat.name), eq(wallpapersTable.isDeleted, false)))
        .orderBy(desc(wallpapersTable.likeCount))
        .limit(1);
      return { slug: cat.slug, thumbnailUrl: sample?.thumbnailUrl ?? null };
    })
  );
  const thumbMap = new Map(thumbs.map(t => [t.slug, t.thumbnailUrl]));

  const categories = CATEGORIES.map((cat, idx) => ({
    id: idx + 1,
    name: cat.name,
    slug: cat.slug,
    wallpaperCount: countMap.get(cat.name) ?? 0,
    thumbnailUrl: thumbMap.get(cat.slug) ?? null,
  }));

  res.json(categories);
});

// GET /categories/:slug
router.get("/categories/:slug", async (req, res): Promise<void> => {
  const slug = Array.isArray(req.params.slug) ? req.params.slug[0] : req.params.slug;
  const query = GetCategoryQueryParams.safeParse(req.query);
  const page = (query.success ? query.data.page : undefined) ?? 1;
  const sort = (query.success ? query.data.sort : undefined) ?? "newest";
  const limit = 24;
  const offset = (page - 1) * limit;

  const catDef = CATEGORIES.find(c => c.slug === slug);
  if (!catDef) { res.status(404).json({ error: "Category not found" }); return; }

  let orderBy;
  switch (sort) {
    case "most_downloaded": orderBy = desc(wallpapersTable.downloadCount); break;
    case "most_liked": orderBy = desc(wallpapersTable.likeCount); break;
    case "trending": orderBy = desc(sql`${wallpapersTable.viewCount} + ${wallpapersTable.likeCount} * 3`); break;
    default: orderBy = desc(wallpapersTable.createdAt);
  }

  const conditions = [eq(wallpapersTable.category, catDef.name), eq(wallpapersTable.isDeleted, false)];

  const [wallpapers, countResult, thumbResult] = await Promise.all([
    db.select().from(wallpapersTable).where(and(...conditions)).orderBy(orderBy).limit(limit).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(wallpapersTable).where(and(...conditions)),
    db.select({ thumbnailUrl: wallpapersTable.thumbnailUrl }).from(wallpapersTable)
      .where(and(...conditions)).orderBy(desc(wallpapersTable.likeCount)).limit(1),
  ]);

  const total = Number(countResult[0]?.count ?? 0);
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

  res.json({
    category: { id: CATEGORIES.findIndex(c => c.slug === slug) + 1, name: catDef.name, slug: catDef.slug, wallpaperCount: total, thumbnailUrl: thumbResult[0]?.thumbnailUrl ?? null },
    wallpapers: items,
    total,
    page,
  });
});

export default router;
