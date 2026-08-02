import { pgTable, text, serial, timestamp, real, boolean, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

// ── Unified Payment Ledger ────────────────────────────────────────────────────
export const paymentsTable = pgTable("payments", {
  id: serial("id").primaryKey(),
  // Who
  userId: integer("user_id"),                    // null = anonim (destek)
  email: text("email"),
  // What
  type: text("type").notNull(),                  // premium_monthly | premium_yearly | business_monthly | business_yearly | listing_featured | listing_showcase | ad_banner | support_one_time | support_monthly
  amount: real("amount").notNull(),
  currency: text("currency").notNull().default("EUR"),
  // Provider
  provider: text("provider").notNull(),          // stripe | whop | iyzico | paytr
  status: text("status").notNull().default("pending"), // pending | completed | failed | refunded | disputed
  // Provider refs
  stripeSessionId: text("stripe_session_id"),
  stripePaymentIntentId: text("stripe_payment_intent_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  whopMembershipId: text("whop_membership_id"),
  iyzicoPaymentId: text("iyzico_payment_id"),
  iyzicoToken: text("iyzico_token"),
  paytrOrderId: text("paytr_order_id"),
  // Invoice
  invoiceNumber: text("invoice_number"),          // GBO-YYYYMM-NNNNNN
  // Extra data
  metadata: jsonb("metadata").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// ── Premium Memberships ───────────────────────────────────────────────────────
export const premiumMembershipsTable = pgTable("premium_memberships", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().unique(), // her kullanıcı için tek aktif üyelik
  tier: text("tier").notNull(),                  // premium | business
  provider: text("provider").notNull(),          // stripe | whop
  status: text("status").notNull().default("active"), // active | cancelled | expired | past_due
  billingPeriod: text("billing_period").notNull().default("monthly"), // monthly | yearly
  priceAmount: real("price_amount").notNull(),
  currentPeriodStart: timestamp("current_period_start", { withTimezone: true }),
  currentPeriodEnd: timestamp("current_period_end", { withTimezone: true }),
  cancelAtPeriodEnd: boolean("cancel_at_period_end").notNull().default(false),
  stripeSubscriptionId: text("stripe_subscription_id"),
  stripeCustomerId: text("stripe_customer_id"),
  whopMembershipId: text("whop_membership_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// ── Listing Boosts ────────────────────────────────────────────────────────────
export const listingBoostsTable = pgTable("listing_boosts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  listingId: integer("listing_id").notNull(),
  listingType: text("listing_type").notNull(),  // job | realestate | vehicle | marketplace | business
  packageType: text("package_type").notNull(),  // featured | showcase
  provider: text("provider").notNull(),
  amount: real("amount").notNull(),
  status: text("status").notNull().default("pending"), // pending | active | expired | cancelled
  stripeSessionId: text("stripe_session_id"),
  startsAt: timestamp("starts_at", { withTimezone: true }),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// ── Ad Orders ─────────────────────────────────────────────────────────────────
export const adOrdersTable = pgTable("ad_orders", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  packageName: text("package_name").notNull(),   // starter | growth | premium
  placement: text("placement").notNull(),         // homepage | category | search | all
  amount: real("amount").notNull(),
  currency: text("currency").notNull().default("EUR"),
  provider: text("provider").notNull(),
  status: text("status").notNull().default("pending"),
  stripeSessionId: text("stripe_session_id"),
  startsAt: timestamp("starts_at", { withTimezone: true }),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  impressionTarget: integer("impression_target"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// ── Zod Schemas ───────────────────────────────────────────────────────────────
export const insertPaymentSchema = createInsertSchema(paymentsTable).omit({ id: true, createdAt: true, updatedAt: true });
export const insertPremiumMembershipSchema = createInsertSchema(premiumMembershipsTable).omit({ id: true, createdAt: true, updatedAt: true });
export const insertListingBoostSchema = createInsertSchema(listingBoostsTable).omit({ id: true, createdAt: true });
export const insertAdOrderSchema = createInsertSchema(adOrdersTable).omit({ id: true, createdAt: true });

export type Payment = typeof paymentsTable.$inferSelect;
export type PremiumMembership = typeof premiumMembershipsTable.$inferSelect;
export type ListingBoost = typeof listingBoostsTable.$inferSelect;
export type AdOrder = typeof adOrdersTable.$inferSelect;
export type InsertPayment = z.infer<typeof insertPaymentSchema>;
