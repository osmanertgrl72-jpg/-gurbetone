import { pgTable, text, serial, timestamp, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const jobsTable = pgTable("jobs", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  description: text("description"),
  requirements: text("requirements"),
  country: text("country").notNull(),
  city: text("city").notNull(),
  type: text("type").notNull(), // fulltime, parttime, freelance, internship
  salary: text("salary"),
  companyName: text("company_name"),
  companyLogo: text("company_logo"),
  featured: boolean("featured").notNull().default(false),
  active: boolean("active").notNull().default(true),
  postedById: integer("posted_by_id").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertJobSchema = createInsertSchema(jobsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertJob = z.infer<typeof insertJobSchema>;
export type Job = typeof jobsTable.$inferSelect;
