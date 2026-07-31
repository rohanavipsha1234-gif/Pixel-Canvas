import { Router } from "express";
import { db, usersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import {
  RegisterUserBody,
  LoginUserBody,
} from "@workspace/api-zod";
import {
  hashPassword,
  comparePassword,
  signToken,
  requireAuth,
  type AuthUser,
} from "../lib/auth";

const router = Router();

router.post("/auth/register", async (req, res): Promise<void> => {
  const parsed = RegisterUserBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { username, email, password } = parsed.data;

  // Check for exact duplicate (same email + same password)
  const existing = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, email));

  for (const u of existing) {
    const samePassword = await comparePassword(password, u.passwordHash);
    if (samePassword) {
      res.status(400).json({ error: "An account with this email and password already exists." });
      return;
    }
  }

  // Check username uniqueness
  const usernameCheck = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.username, username))
    .limit(1);
  if (usernameCheck.length > 0) {
    res.status(400).json({ error: "Username already taken." });
    return;
  }

  const passwordHash = await hashPassword(password);
  const [user] = await db
    .insert(usersTable)
    .values({ username, email, passwordHash, role: "user", isBanned: false })
    .returning();

  const authUser: AuthUser = {
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role,
    isBanned: user.isBanned,
  };
  const token = signToken(authUser);

  res.status(201).json({
    token,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      avatarUrl: user.avatarUrl,
      bio: user.bio,
      createdAt: user.createdAt.toISOString(),
      role: user.role,
      uploadCount: 0,
      totalLikes: 0,
      totalDownloads: 0,
      isBanned: user.isBanned,
    },
  });
});

router.post("/auth/login", async (req, res): Promise<void> => {
  const parsed = LoginUserBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { email, password } = parsed.data;

  const users = await db
    .select()
    .from(usersTable)
    .where(and(eq(usersTable.email, email), eq(usersTable.isBanned, false)));

  let matchedUser = null;
  for (const u of users) {
    const ok = await comparePassword(password, u.passwordHash);
    if (ok) {
      matchedUser = u;
      break;
    }
  }

  if (!matchedUser) {
    res.status(401).json({ error: "Invalid email or password." });
    return;
  }

  if (matchedUser.isBanned) {
    res.status(403).json({ error: "Account banned: " + (matchedUser.banReason ?? "") });
    return;
  }

  const authUser: AuthUser = {
    id: matchedUser.id,
    username: matchedUser.username,
    email: matchedUser.email,
    role: matchedUser.role,
    isBanned: matchedUser.isBanned,
  };
  const token = signToken(authUser);

  res.json({
    token,
    user: {
      id: matchedUser.id,
      username: matchedUser.username,
      email: matchedUser.email,
      avatarUrl: matchedUser.avatarUrl,
      bio: matchedUser.bio,
      createdAt: matchedUser.createdAt.toISOString(),
      role: matchedUser.role,
      uploadCount: 0,
      totalLikes: 0,
      totalDownloads: 0,
      isBanned: matchedUser.isBanned,
    },
  });
});

router.post("/auth/logout", (_req, res): void => {
  res.json({ success: true });
});

router.get("/auth/me", requireAuth, async (req, res): Promise<void> => {
  const authUser = (req as typeof req & { user: AuthUser }).user;
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, authUser.id))
    .limit(1);

  if (!user) {
    res.status(401).json({ error: "User not found" });
    return;
  }

  res.json({
    id: user.id,
    username: user.username,
    email: user.email,
    avatarUrl: user.avatarUrl,
    bio: user.bio,
    createdAt: user.createdAt.toISOString(),
    role: user.role,
    uploadCount: 0,
    totalLikes: 0,
    totalDownloads: 0,
    isBanned: user.isBanned,
  });
});

export default router;
