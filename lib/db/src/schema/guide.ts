import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const guideCategoriesTable = pgTable("guide_categories", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull(),
  icon: text("icon").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const guideArticlesTable = pgTable("guide_articles", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  categoryId: integer("category_id").notNull(),
  summary: text("summary"),
  content: text("content").notNull(),
  language: text("language").notNull().default("both"), // tr, de, both
  tags: text("tags").array().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertGuideCategorySchema = createInsertSchema(guideCategoriesTable).omit({ id: true, createdAt: true });
export const insertGuideArticleSchema = createInsertSchema(guideArticlesTable).omit({ id: true, createdAt: true });
export type InsertGuideCategory = z.infer<typeof insertGuideCategorySchema>;
export type InsertGuideArticle = z.infer<typeof insertGuideArticleSchema>;
export type GuideCategory = typeof guideCategoriesTable.$inferSelect;
export type GuideArticle = typeof guideArticlesTable.$inferSelect;
