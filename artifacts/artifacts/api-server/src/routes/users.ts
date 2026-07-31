import { Router } from "express";
import { db, usersTable, wallpapersTable, reactionsTable, favoritesTable } from "@workspace/db";
import { eq, desc, sql, and } from "drizzle-orm";
import { GetUserWallpapersQueryParams, UpdateProfileBody, GetUserFavoritesQueryParams } from "@workspace/api-zod";
import { requireAuth, type AuthUser } from "../lib/auth";

const router = Router();

function getAuthUser(req: Parameters<typeof requireAuth>[0]) {
  return (req as typeof req & { user?: AuthUser }).user;
}

async function getUploaderStats(userId: number) {
  const [uploadCount] = await db
    .select({ count: sql<number>`count(*)` })
    .from(wallpapersTable)
    .where(and(eq(wallpapersTable.uploaderId, userId), eq(wallpapersTable.isDeleted, false)));

  const [likesResult] = await db
    .select({ total: sql<number>`coalesce(sum(${wallpapersTable.likeCount}), 0)` })
    .from(wallpapersTable)
    .where(and(eq(wallpapersTable.uploaderId, userId), eq(wallpapersTable.isDeleted, false)));

  const [downloadsResult] = await db
    .select({ total: sql<number>`coalesce(sum(${wallpapersTable.downloadCount}), 0)` })
    .from(wallpapersTable)
    .where(and(eq(wallpapersTable.uploaderId, userId), eq(wallpapersTable.isDeleted, false)));

  return {
    uploadCount: Number(uploadCount?.count ?? 0),
    totalLikes: Number(likesResult?.total ?? 0),
    totalDownloads: Number(downloadsResult?.total ?? 0),
  };
}

// GET /users/:username
router.get("/users/:username", async (req, res): Promise<void> => {
  const username = Array.isArray(req.params.username) ? req.params.username[0] : req.params.username;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.username, username!)).limit(1);
  if (!user) { res.status(404).json({ error: "User not found" }); return; }

  const stats = await getUploaderStats(user.id);
  res.json({
    id: user.id,
    username: user.username,
    avatarUrl: user.avatarUrl,
    bio: user.bio,
    createdAt: user.createdAt.toISOString(),
    ...stats,
  });
});

// GET /users/:username/wallpapers
router.get("/users/:username/wallpapers", async (req, res): Promise<void> => {
  const username = Array.isArray(req.params.username) ? req.params.username[0] : req.params.username;
  const query = GetUserWallpapersQueryParams.safeParse(req.query);
  const page = (query.success ? query.data.page : undefined) ?? 1;
  const limit = (query.success ? query.data.limit : undefined) ?? 24;
  const offset = (page - 1) * limit;

  const [user] = await db.select().from(usersTable).where(eq(usersTable.username, username!)).limit(1);
  if (!user) { res.status(404).json({ error: "User not found" }); return; }

  const [wallpapers, countResult] = await Promise.all([
    db.select().from(wallpapersTable)
      .where(and(eq(wallpapersTable.uploaderId, user.id), eq(wallpapersTable.isDeleted, false)))
      .orderBy(desc(wallpapersTable.createdAt))
      .limit(limit).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(wallpapersTable)
      .where(and(eq(wallpapersTable.uploaderId, user.id), eq(wallpapersTable.isDeleted, false))),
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
    uploaderName: user.username,
    uploaderAvatarUrl: user.avatarUrl,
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

// PATCH /users/me/profile
router.patch("/users/me/profile", requireAuth, async (req, res): Promise<void> => {
  const user = getAuthUser(req)!;
  const parsed = UpdateProfileBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [updated] = await db
    .update(usersTable)
    .set({
      ...(parsed.data.username ? { username: parsed.data.username } : {}),
      ...(parsed.data.bio !== undefined ? { bio: parsed.data.bio } : {}),
      ...(parsed.data.avatarUrl !== undefined ? { avatarUrl: parsed.data.avatarUrl } : {}),
    })
    .where(eq(usersTable.id, user.id))
    .returning();

  const stats = await getUploaderStats(updated.id);
  res.json({
    id: updated.id,
    username: updated.username,
    email: updated.email,
    avatarUrl: updated.avatarUrl,
    bio: updated.bio,
    createdAt: updated.createdAt.toISOString(),
    role: updated.role,
    ...stats,
    isBanned: updated.isBanned,
  });
});

// GET /users/me/favorites
router.get("/users/me/favorites", requireAuth, async (req, res): Promise<void> => {
  const user = getAuthUser(req)!;
  const query = GetUserFavoritesQueryParams.safeParse(req.query);
  const page = (query.success ? query.data.page : undefined) ?? 1;
  const limit = 24;
  const offset = (page - 1) * limit;

  const favs = await db
    .select({ wallpaper: wallpapersTable })
    .from(favoritesTable)
    .innerJoin(wallpapersTable, eq(favoritesTable.wallpaperId, wallpapersTable.id))
    .where(and(eq(favoritesTable.userId, user.id), eq(wallpapersTable.isDeleted, false)))
    .orderBy(desc(favoritesTable.createdAt))
    .limit(limit)
    .offset(offset);

  const [countResult] = await db
    .select({ count: sql<number>`count(*)` })
    .from(favoritesTable)
    .innerJoin(wallpapersTable, eq(favoritesTable.wallpaperId, wallpapersTable.id))
    .where(and(eq(favoritesTable.userId, user.id), eq(wallpapersTable.isDeleted, false)));

  const items = favs.map(({ wallpaper: w }) => ({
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
    isFavorited: true,
  }));

  res.json({ wallpapers: items, total: Number(countResult?.count ?? 0), page, limit });
});

export default router;
