import { pgTable, text, serial, timestamp, boolean, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const marketplaceTable = pgTable("marketplace", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  description: text("description"),
  country: text("country").notNull(),
  city: text("city").notNull(),
  price: real("price").notNull(),
  currency: text("currency").notNull().default("EUR"),
  condition: text("condition").notNull(), // new, likenew, good, fair, poor
  images: text("images").array().notNull().default([]),
  featured: boolean("featured").notNull().default(false),
  sold: boolean("sold").notNull().default(false),
  sellerId: integer("seller_id").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertMarketplaceSchema = createInsertSchema(marketplaceTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertMarketplace = z.infer<typeof insertMarketplaceSchema>;
export type Marketplace = typeof marketplaceTable.$inferSelect;
