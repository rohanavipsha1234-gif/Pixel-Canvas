import { Router } from "express";
import { db, commentsTable, usersTable } from "@workspace/db";
import { eq, desc, sql, and } from "drizzle-orm";
import { CreateCommentBody, ListCommentsQueryParams, DeleteCommentParams } from "@workspace/api-zod";
import { requireAuth, type AuthUser } from "../lib/auth";

const router = Router();

function getAuthUser(req: Parameters<typeof requireAuth>[0]) {
  return (req as typeof req & { user?: AuthUser }).user;
}

// GET /wallpapers/:id/comments
router.get("/wallpapers/:id/comments", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const wallpaperId = parseInt(raw!, 10);
  const query = ListCommentsQueryParams.safeParse(req.query);
  const page = (query.success ? query.data.page : undefined) ?? 1;
  const limit = 20;
  const offset = (page - 1) * limit;

  const [comments, countResult] = await Promise.all([
    db.select({
      id: commentsTable.id,
      wallpaperId: commentsTable.wallpaperId,
      userId: commentsTable.userId,
      content: commentsTable.content,
      createdAt: commentsTable.createdAt,
      username: usersTable.username,
      userAvatarUrl: usersTable.avatarUrl,
    })
      .from(commentsTable)
      .leftJoin(usersTable, eq(commentsTable.userId, usersTable.id))
      .where(eq(commentsTable.wallpaperId, wallpaperId))
      .orderBy(desc(commentsTable.createdAt))
      .limit(limit)
      .offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(commentsTable).where(eq(commentsTable.wallpaperId, wallpaperId)),
  ]);

  res.json({
    comments: comments.map(c => ({
      id: c.id,
      wallpaperId: c.wallpaperId,
      userId: c.userId,
      username: c.username ?? "unknown",
      userAvatarUrl: c.userAvatarUrl ?? null,
      content: c.content,
      createdAt: c.createdAt.toISOString(),
    })),
    total: Number(countResult[0]?.count ?? 0),
    page,
  });
});

// POST /wallpapers/:id/comments
router.post("/wallpapers/:id/comments", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const wallpaperId = parseInt(raw!, 10);
  const user = getAuthUser(req)!;
  const parsed = CreateCommentBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [comment] = await db
    .insert(commentsTable)
    .values({ wallpaperId, userId: user.id, content: parsed.data.content })
    .returning();

  res.status(201).json({
    id: comment.id,
    wallpaperId: comment.wallpaperId,
    userId: comment.userId,
    username: user.username,
    userAvatarUrl: null,
    content: comment.content,
    createdAt: comment.createdAt.toISOString(),
  });
});

// DELETE /comments/:commentId
router.delete("/comments/:commentId", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.commentId) ? req.params.commentId[0] : req.params.commentId;
  const commentId = parseInt(raw!, 10);
  const user = getAuthUser(req)!;

  const [comment] = await db.select().from(commentsTable).where(eq(commentsTable.id, commentId)).limit(1);
  if (!comment) { res.status(404).json({ error: "Not found" }); return; }

  if (comment.userId !== user.id && user.role !== "admin" && user.role !== "moderator") {
    res.status(403).json({ error: "Forbidden" }); return;
  }

  await db.delete(commentsTable).where(eq(commentsTable.id, commentId));
  res.status(204).send();
});

export default router;
