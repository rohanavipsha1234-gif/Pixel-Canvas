import { pgTable, text, serial, timestamp, boolean, integer, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const wallpapersTable = pgTable("wallpapers", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  imageUrl: text("image_url").notNull(),
  thumbnailUrl: text("thumbnail_url").notNull(),
  category: text("category").notNull(),
  tags: text("tags").array().notNull().default([]),
  uploaderId: integer("uploader_id").notNull().references(() => usersTable.id),
  width: integer("width").notNull(),
  height: integer("height").notNull(),
  fileSize: integer("file_size"),
  likeCount: integer("like_count").notNull().default(0),
  dislikeCount: integer("dislike_count").notNull().default(0),
  viewCount: integer("view_count").notNull().default(0),
  downloadCount: integer("download_count").notNull().default(0),
  isFeatured: boolean("is_featured").notNull().default(false),
  isDeleted: boolean("is_deleted").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (t) => [
  index("wallpapers_uploader_idx").on(t.uploaderId),
  index("wallpapers_category_idx").on(t.category),
  index("wallpapers_created_at_idx").on(t.createdAt),
]);

export const insertWallpaperSchema = createInsertSchema(wallpapersTable).omit({ id: true, createdAt: true, updatedAt: true, likeCount: true, dislikeCount: true, viewCount: true, downloadCount: true });
export type InsertWallpaper = z.infer<typeof insertWallpaperSchema>;
export type Wallpaper = typeof wallpapersTable.$inferSelect;
