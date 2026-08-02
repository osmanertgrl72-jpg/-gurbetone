import { pgTable, text, serial, timestamp, real, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const donationsTable = pgTable("donations", {
  id: serial("id").primaryKey(),
  displayName: text("display_name"),          // null = anonim
  email: text("email"),
  amount: real("amount").notNull(),
  currency: text("currency").notNull().default("EUR"),
  type: text("type").notNull().default("one_time"),  // one_time | monthly
  paymentProvider: text("payment_provider").notNull().default("stripe"), // stripe | iyzico | paytr
  status: text("status").notNull().default("pending"), // pending | completed | failed | refunded
  stripeSessionId: text("stripe_session_id"),
  stripePaymentIntentId: text("stripe_payment_intent_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  iyzicoPaymentId: text("iyzico_payment_id"),
  showOnSupporters: boolean("show_on_supporters").notNull().default(false),
  message: text("message"),                   // isteğe bağlı kişisel not
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertDonationSchema = createInsertSchema(donationsTable).omit({ id: true, createdAt: true });
export type InsertDonation = z.infer<typeof insertDonationSchema>;
export type Donation = typeof donationsTable.$inferSelect;
