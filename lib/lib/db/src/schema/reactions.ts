import { pgTable, text, serial, timestamp, integer, unique, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { wallpapersTable } from "./wallpapers";

export const reactionsTable = pgTable("reactions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  wallpaperId: integer("wallpaper_id").notNull().references(() => wallpapersTable.id),
  type: text("type").notNull(), // 'like' | 'dislike'
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  unique("reactions_user_wallpaper_unique").on(t.userId, t.wallpaperId),
  index("reactions_wallpaper_idx").on(t.wallpaperId),
]);

export const insertReactionSchema = createInsertSchema(reactionsTable).omit({ id: true, createdAt: true });
export type InsertReaction = z.infer<typeof insertReactionSchema>;
export type Reaction = typeof reactionsTable.$inferSelect;
