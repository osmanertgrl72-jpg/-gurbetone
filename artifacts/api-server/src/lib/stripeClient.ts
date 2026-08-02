/**
 * Stripe istemcisi — API anahtarı yoksa null döner (mock mod).
 * STRIPE_SECRET_KEY ortam değişkeni ile aktive edin.
 * Test modu için: sk_test_... ile başlayan anahtarı kullanın.
 * Canlı mod için: sk_live_... ile başlayan anahtarı kullanın.
 */
import Stripe from "stripe";

let _stripe: Stripe | null = null;

export function getStripe(): Stripe | null {
  if (_stripe) return _stripe;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  _stripe = new Stripe(key);
  return _stripe;
}

export const isStripeConfigured = () => !!process.env.STRIPE_SECRET_KEY;
export const isStripeLiveMode    = () => process.env.STRIPE_SECRET_KEY?.startsWith("sk_live_") ?? false;
export const isStripeTestMode    = () => process.env.STRIPE_SECRET_KEY?.startsWith("sk_test_") ?? false;

// Stripe Price IDs (Stripe dashboard'da oluşturun)
export const STRIPE_PRICES = {
  premiumMonthly:   process.env.STRIPE_PREMIUM_MONTHLY_PRICE_ID   ?? "",
  premiumYearly:    process.env.STRIPE_PREMIUM_YEARLY_PRICE_ID    ?? "",
  businessMonthly:  process.env.STRIPE_BUSINESS_MONTHLY_PRICE_ID  ?? "",
  businessYearly:   process.env.STRIPE_BUSINESS_YEARLY_PRICE_ID   ?? "",
  listingFeatured:  process.env.STRIPE_LISTING_FEATURED_PRICE_ID  ?? "",
  listingShowcase:  process.env.STRIPE_LISTING_SHOWCASE_PRICE_ID  ?? "",
} as const;

// Stripe Webhook imzasını doğrula
export function constructStripeEvent(payload: Buffer | string, sig: string): Stripe.Event | null {
  const stripe  = getStripe();
  const secret  = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) return null;
  try {
    return stripe.webhooks.constructEvent(payload, sig, secret);
  } catch {
    return null;
  }
}
