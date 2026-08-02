/**
 * Stripe istemcisi — gerçek API anahtarı eklenene kadar mock modunda çalışır.
 * Anahtarı STRIPE_SECRET_KEY ortam değişkeni olarak ayarlayın.
 */

let stripe: any = null;

export function getStripe() {
  if (stripe) return stripe;

  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    return null; // Mock modu: anahtar henüz eklenmedi
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const Stripe = require("stripe");
    stripe = new Stripe(key, { apiVersion: "2024-06-20" });
    return stripe;
  } catch {
    return null;
  }
}

export const STRIPE_AVAILABLE = !!process.env.STRIPE_SECRET_KEY;
