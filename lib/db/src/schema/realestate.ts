import { pgTable, text, serial, timestamp, boolean, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const realEstateTable = pgTable("real_estate", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  type: text("type").notNull(), // rent, sale
  propertyType: text("property_type"), // apartment, house, villa, office, land, other
  description: text("description"),
  country: text("country").notNull(),
  city: text("city").notNull(),
  district: text("district"),
  address: text("address"),
  price: real("price").notNull(),
  currency: text("currency").notNull().default("EUR"),
  rooms: integer("rooms").notNull(),
  area: real("area").notNull(),
  floor: integer("floor"),
  images: text("images").array().notNull().default([]),
  features: text("features").array().notNull().default([]),
  featured: boolean("featured").notNull().default(false),
  ownerId: integer("owner_id").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertRealEstateSchema = createInsertSchema(realEstateTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertRealEstate = z.infer<typeof insertRealEstateSchema>;
export type RealEstate = typeof realEstateTable.$inferSelect;
