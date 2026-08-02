import { pgTable, text, serial, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const kidsResourcesTable = pgTable("kids_resources", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  category: text("category").notNull(), // education, event, health, activity, story, other
  description: text("description"),
  ageGroup: text("age_group").notNull(), // toddler, preschool, school, teen
  language: text("language").notNull().default("both"), // tr, de, both
  imageUrl: text("image_url"),
  link: text("link"),
  featured: boolean("featured").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertKidsResourceSchema = createInsertSchema(kidsResourcesTable).omit({ id: true, createdAt: true });
export type InsertKidsResource = z.infer<typeof insertKidsResourceSchema>;
export type KidsResource = typeof kidsResourcesTable.$inferSelect;
