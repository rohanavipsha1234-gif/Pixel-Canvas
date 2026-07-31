import { Router } from "express";
import { db, usersTable, wallpapersTable, reportsTable } from "@workspace/db";
import { eq, desc, sql, and, ilike } from "drizzle-orm";
import {
  ListReportsQueryParams,
  ListAdminUsersQueryParams,
  BanUserParams,
  BanUserBody,
  FeatureWallpaperParams,
  FeatureWallpaperBody,
} from "@workspace/api-zod";
import { requireAuth, requireAdmin, type AuthUser } from "../lib/auth";

const router = Router();

// All admin routes require auth + admin role
router.use(requireAuth, requireAdmin);

// GET /admin/stats
router.get("/admin/stats", async (req, res): Promise<void> => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [userCount, wallpaperCount, downloadResult, viewResult, dailyResult, pendingReportsResult] = await Promise.all([
    db.select({ count: sql<number>`count(*)` }).from(usersTable),
    db.select({ count: sql<number>`count(*)` }).from(wallpapersTable).where(eq(wallpapersTable.isDeleted, false)),
    db.select({ total: sql<number>`coalesce(sum(${wallpapersTable.downloadCount}), 0)` }).from(wallpapersTable).where(eq(wallpapersTable.isDeleted, false)),
    db.select({ total: sql<number>`coalesce(sum(${wallpapersTable.viewCount}), 0)` }).from(wallpapersTable).where(eq(wallpapersTable.isDeleted, false)),
    db.select({ count: sql<number>`count(*)` }).from(wallpapersTable).where(and(eq(wallpapersTable.isDeleted, false), sql`${wallpapersTable.createdAt} >= ${today}`)),
    db.select({ count: sql<number>`count(*)` }).from(reportsTable).where(eq(reportsTable.status, "pending")),
  ]);

  res.json({
    totalUsers: Number(userCount[0]?.count ?? 0),
    totalWallpapers: Number(wallpaperCount[0]?.count ?? 0),
    totalDownloads: Number(downloadResult[0]?.total ?? 0),
    totalViews: Number(viewResult[0]?.total ?? 0),
    dailyUploads: Number(dailyResult[0]?.count ?? 0),
    activeUsers: Number(userCount[0]?.count ?? 0),
    pendingReports: Number(pendingReportsResult[0]?.count ?? 0),
  });
});

// GET /admin/reports
router.get("/admin/reports", async (req, res): Promise<void> => {
  const query = ListReportsQueryParams.safeParse(req.query);
  const status = (query.success ? query.data.status : undefined) ?? "pending";
  const page = (query.success ? query.data.page : undefined) ?? 1;
  const limit = 20;
  const offset = (page - 1) * limit;

  const conditions = status ? [eq(reportsTable.status, status)] : [];

  const [reports, countResult] = await Promise.all([
    db.select({
      id: reportsTable.id,
      wallpaperId: reportsTable.wallpaperId,
      reporterId: reportsTable.reporterId,
      reason: reportsTable.reason,
      description: reportsTable.description,
      status: reportsTable.status,
      createdAt: reportsTable.createdAt,
      wallpaperTitle: wallpapersTable.title,
      wallpaperThumb: wallpapersTable.thumbnailUrl,
      reporterUsername: usersTable.username,
    })
      .from(reportsTable)
      .leftJoin(wallpapersTable, eq(reportsTable.wallpaperId, wallpapersTable.id))
      .leftJoin(usersTable, eq(reportsTable.reporterId, usersTable.id))
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(desc(reportsTable.createdAt))
      .limit(limit)
      .offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(reportsTable).where(conditions.length ? and(...conditions) : undefined),
  ]);

  res.json({
    reports: reports.map(r => ({
      id: r.id,
      wallpaperId: r.wallpaperId,
      wallpaperTitle: r.wallpaperTitle ?? "unknown",
      wallpaperThumb: r.wallpaperThumb ?? null,
      reporterId: r.reporterId,
      reporterUsername: r.reporterUsername ?? "unknown",
      reason: r.reason,
      description: r.description,
      status: r.status,
      createdAt: r.createdAt.toISOString(),
    })),
    total: Number(countResult[0]?.count ?? 0),
    page,
  });
});

// POST /admin/reports/:id/resolve  — mark a report resolved
router.post("/admin/reports/:id/resolve", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw!, 10);
  await db.update(reportsTable).set({ status: "resolved" }).where(eq(reportsTable.id, id));
  res.json({ success: true });
});

// POST /admin/reports/:id/dismiss  — mark a report dismissed (not actioned)
router.post("/admin/reports/:id/dismiss", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw!, 10);
  await db.update(reportsTable).set({ status: "reviewed" }).where(eq(reportsTable.id, id));
  res.json({ success: true });
});

// GET /admin/users
router.get("/admin/users", async (req, res): Promise<void> => {
  const query = ListAdminUsersQueryParams.safeParse(req.query);
  const page = (query.success ? query.data.page : undefined) ?? 1;
  const q = query.success ? query.data.q : undefined;
  const limit = 20;
  const offset = (page - 1) * limit;

  const conditions = q ? [ilike(usersTable.username, `%${q}%`)] : [];

  const [users, countResult] = await Promise.all([
    db.select().from(usersTable)
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(desc(usersTable.createdAt))
      .limit(limit).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(usersTable).where(conditions.length ? and(...conditions) : undefined),
  ]);

  res.json({
    users: users.map(u => ({
      id: u.id,
      username: u.username,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt.toISOString(),
      uploadCount: 0,
      isBanned: u.isBanned,
      banReason: u.banReason,
      avatarUrl: u.avatarUrl,
    })),
    total: Number(countResult[0]?.count ?? 0),
    page,
  });
});

// POST /admin/users/:userId/ban
router.post("/admin/users/:userId/ban", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.userId) ? req.params.userId[0] : req.params.userId;
  const userId = parseInt(raw!, 10);
  const parsed = BanUserBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  await db.update(usersTable).set({ isBanned: true, banReason: parsed.data.reason }).where(eq(usersTable.id, userId));
  res.json({ success: true });
});

// POST /admin/users/:userId/unban
router.post("/admin/users/:userId/unban", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.userId) ? req.params.userId[0] : req.params.userId;
  const userId = parseInt(raw!, 10);
  await db.update(usersTable).set({ isBanned: false, banReason: null }).where(eq(usersTable.id, userId));
  res.json({ success: true });
});

// DELETE /admin/wallpapers/:id  — hard-delete (remove from DB entirely) or soft-delete
router.delete("/admin/wallpapers/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw!, 10);
  await db.update(wallpapersTable).set({ isDeleted: true }).where(eq(wallpapersTable.id, id));
  res.status(204).send();
});

// POST /admin/wallpapers/:id/feature
router.post("/admin/wallpapers/:id/feature", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw!, 10);
  const parsed = FeatureWallpaperBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  await db.update(wallpapersTable).set({ isFeatured: parsed.data.featured }).where(eq(wallpapersTable.id, id));
  res.json({ success: true });
});

export default router;
