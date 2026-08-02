/**
 * GurbetOne Unified Payment Router
 * Tüm ödeme akışlarını tek bir endpoint'ten yönetir.
 *
 * POST /api/payments/checkout          — Checkout oturumu başlat
 * POST /api/payments/webhook/stripe    — Stripe webhook
 * POST /api/payments/webhook/iyzico    — iyzico callback
 * POST /api/payments/webhook/paytr     — PayTR bildirim
 * GET  /api/payments/history           — Kullanıcı ödeme geçmişi
 * GET  /api/payments/premium-status    — Aktif premium durumu
 * GET  /api/payments/invoice/:id       — Fatura HTML
 * GET  /api/payments/providers         — Hangi sağlayıcılar aktif?
 */

import { Router, type IRouter } from "express";
import { eq, desc, and, gte, sql } from "drizzle-orm";
import {
  db,
  paymentsTable,
  premiumMembershipsTable,
  listingBoostsTable,
  adOrdersTable,
  donationsTable,
} from "@workspace/db";
import {
  getStripe,
  isStripeConfigured,
  isStripeLiveMode,
  constructStripeEvent,
  STRIPE_PRICES,
} from "../lib/stripeClient";
import { getWhopClient } from "../lib/whopClient";
import {
  isIyzicoConfigured,
  isIyzicoSandbox,
  createIyzicoCheckout,
  retrieveIyzicoCheckout,
} from "../lib/iyzicoClient";
import {
  isPaytrConfigured,
  createPaytrToken,
  verifyPaytrNotification,
} from "../lib/paytrClient";

const router: IRouter = Router();

// ─── Helpers ───────────────────────────────────────────────────────────────────

function generateInvoiceNumber(): string {
  const now   = new Date();
  const year  = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const rand  = Math.floor(Math.random() * 999999).toString().padStart(6, "0");
  return `GBO-${year}${month}-${rand}`;
}

function getBaseUrl(req: any): string {
  return (
    process.env.APP_BASE_URL ??
    (req.headers.origin as string) ??
    (process.env.REPLIT_DEV_DOMAIN ? `https://${process.env.REPLIT_DEV_DOMAIN}` : null) ??
    "http://localhost:3000"
  );
}

// Payment type meta — fiyatlar ve Stripe price ID'leri
const PAYMENT_META: Record<string, { amount: number; label: string; stripePriceId: string; mode: "payment" | "subscription" }> = {
  premium_monthly:  { amount: 4.99,  label: "GurbetOne Premium (Aylık)",  stripePriceId: STRIPE_PRICES.premiumMonthly,  mode: "subscription" },
  premium_yearly:   { amount: 47.90, label: "GurbetOne Premium (Yıllık)", stripePriceId: STRIPE_PRICES.premiumYearly,   mode: "subscription" },
  business_monthly: { amount: 29.99, label: "GurbetOne İşletme (Aylık)",  stripePriceId: STRIPE_PRICES.businessMonthly, mode: "subscription" },
  business_yearly:  { amount: 287.90,label: "GurbetOne İşletme (Yıllık)", stripePriceId: STRIPE_PRICES.businessYearly,  mode: "subscription" },
  listing_featured: { amount: 9.99,  label: "Öne Çıkan İlan",             stripePriceId: STRIPE_PRICES.listingFeatured, mode: "payment" },
  listing_showcase: { amount: 19.99, label: "Vitrin İlan",                 stripePriceId: STRIPE_PRICES.listingShowcase, mode: "payment" },
  ad_starter:       { amount: 29.99, label: "Reklam Paketi - Başlangıç",  stripePriceId: "",                            mode: "payment" },
  ad_growth:        { amount: 79.99, label: "Reklam Paketi - Büyüme",     stripePriceId: "",                            mode: "payment" },
  ad_premium:       { amount: 149.99,label: "Reklam Paketi - Premium",    stripePriceId: "",                            mode: "payment" },
};

// ─── GET /api/payments/providers ──────────────────────────────────────────────
router.get("/payments/providers", (_req, res): void => {
  res.json({
    stripe:  { configured: isStripeConfigured(), liveMode: isStripeLiveMode() },
    whop:    { configured: !!(process.env.WHOP_PLAN_PREMIUM || process.env.WHOP_PLAN_BUSINESS) },
    iyzico:  { configured: isIyzicoConfigured(), sandbox: isIyzicoSandbox() },
    paytr:   { configured: isPaytrConfigured() },
  });
});

// ─── POST /api/payments/checkout ──────────────────────────────────────────────
router.post("/payments/checkout", async (req, res): Promise<void> => {
  const {
    type,           // premium_monthly | premium_yearly | business_monthly | business_yearly | listing_featured | listing_showcase | ad_* | support_*
    provider,       // stripe | whop | iyzico | paytr
    userId,
    email,
    // Listing boost
    listingId,
    listingType,
    // Custom amount (support / ad)
    amount: customAmount,
    // Billing
    successUrl: customSuccess,
    cancelUrl: customCancel,
    // iyzico extra
    userName,
    userSurname,
    userIp,
    userAddress,
    userPhone,
    userCity = "Istanbul",
    // PayTR extra
    paytrUserName,
    paytrUserAddress,
    paytrUserPhone,
  } = req.body;

  if (!type || !provider) {
    res.status(400).json({ error: "type ve provider zorunludur." });
    return;
  }

  const meta       = PAYMENT_META[type];
  const finalAmt   = meta?.amount ?? parseFloat(customAmount) ?? 0;
  const label      = meta?.label  ?? type;
  const baseUrl    = getBaseUrl(req);
  const successUrl = customSuccess ?? `${baseUrl}/odeme/basarili`;
  const cancelUrl  = customCancel  ?? `${baseUrl}/odeme/iptal`;

  if (finalAmt <= 0) {
    res.status(400).json({ error: "Geçersiz tutar." });
    return;
  }

  // DB kaydı oluştur
  const invoiceNumber = generateInvoiceNumber();
  const [payment] = await db.insert(paymentsTable).values({
    userId: userId ? parseInt(userId) : null,
    email: email || null,
    type,
    amount: finalAmt,
    currency: "EUR",
    provider,
    status: "pending",
    invoiceNumber,
    metadata: { label, listingId, listingType },
  }).returning();

  // ── STRIPE ────────────────────────────────────────────────────────────────
  if (provider === "stripe") {
    const stripe = getStripe();
    if (!stripe) {
      // Mock mod — Stripe anahtarı yok
      await db.update(paymentsTable).set({ status: "completed" }).where(eq(paymentsTable.id, payment.id));
      res.json({
        mode: "mock",
        paymentId: payment.id,
        invoiceNumber,
        checkoutUrl: `${successUrl}?paymentId=${payment.id}&mock=1`,
        message: "Stripe anahtarı henüz eklenmedi. STRIPE_SECRET_KEY ile aktive edin.",
      });
      return;
    }

    const isSubscription = meta?.mode === "subscription";
    const priceId        = meta?.stripePriceId;

    if (isSubscription && priceId) {
      // Abonelik — kayıtlı Price ID kullan
      const session = await stripe.checkout.sessions.create({
        mode: "subscription",
        line_items: [{ price: priceId, quantity: 1 }],
        customer_email: email || undefined,
        success_url: `${successUrl}?paymentId=${payment.id}&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url:  cancelUrl,
        metadata: { paymentId: String(payment.id), type, userId: String(userId ?? "") },
        subscription_data: { metadata: { paymentId: String(payment.id), type, userId: String(userId ?? "") } },
      });
      await db.update(paymentsTable).set({ stripeSessionId: session.id }).where(eq(paymentsTable.id, payment.id));
      res.json({ paymentId: payment.id, checkoutUrl: session.url, mode: "stripe" });

    } else if (isSubscription && !priceId) {
      // Abonelik — Price ID yok, dinamik oluştur
      const price = await stripe.prices.create({
        unit_amount: Math.round(finalAmt * 100),
        currency: "eur",
        recurring: { interval: type.includes("yearly") ? "year" : "month" },
        product_data: { name: label },
      });
      const session = await stripe.checkout.sessions.create({
        mode: "subscription",
        line_items: [{ price: price.id, quantity: 1 }],
        customer_email: email || undefined,
        success_url: `${successUrl}?paymentId=${payment.id}&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url:  cancelUrl,
        metadata: { paymentId: String(payment.id), type, userId: String(userId ?? "") },
      });
      await db.update(paymentsTable).set({ stripeSessionId: session.id }).where(eq(paymentsTable.id, payment.id));
      res.json({ paymentId: payment.id, checkoutUrl: session.url, mode: "stripe" });

    } else {
      // Tek seferlik ödeme
      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        line_items: [{
          price_data: {
            currency: "eur",
            unit_amount: Math.round(finalAmt * 100),
            product_data: { name: label },
          },
          quantity: 1,
        }],
        customer_email: email || undefined,
        success_url: `${successUrl}?paymentId=${payment.id}&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url:  cancelUrl,
        payment_method_types: ["card", "paypal"],
        metadata: { paymentId: String(payment.id), type, userId: String(userId ?? "") },
      });
      await db.update(paymentsTable).set({ stripeSessionId: session.id }).where(eq(paymentsTable.id, payment.id));
      res.json({ paymentId: payment.id, checkoutUrl: session.url, mode: "stripe" });
    }
    return;
  }

  // ── WHOP ──────────────────────────────────────────────────────────────────
  if (provider === "whop") {
    const planIds: Record<string, string | undefined> = {
      premium_monthly:  process.env.WHOP_PLAN_PREMIUM,
      premium_yearly:   process.env.WHOP_PLAN_PREMIUM_YEARLY,
      business_monthly: process.env.WHOP_PLAN_BUSINESS,
      business_yearly:  process.env.WHOP_PLAN_BUSINESS_YEARLY,
    };
    const planId = planIds[type];
    if (!planId) {
      res.status(400).json({
        error: `Whop plan ID bulunamadı. WHOP_PLAN_${type.toUpperCase()} ortam değişkenini ayarlayın.`,
      });
      return;
    }
    try {
      const client = await getWhopClient();
      const config = await (client as any).checkout_configurations?.create({
        plan_id: planId,
        redirect_url: `${successUrl}?paymentId=${payment.id}&tier=${type.replace("_monthly","").replace("_yearly","")}`,
        metadata: { paymentId: String(payment.id), type },
      });
      if (!config?.purchase_url) throw new Error("Whop checkout URL alınamadı");
      const configId = (config as any).id as string | undefined;
      await db.update(paymentsTable).set({ whopMembershipId: configId ?? null }).where(eq(paymentsTable.id, payment.id));
      res.json({ paymentId: payment.id, checkoutUrl: config.purchase_url, mode: "whop" });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
    return;
  }

  // ── IYZICO ────────────────────────────────────────────────────────────────
  if (provider === "iyzico") {
    if (!isIyzicoConfigured()) {
      await db.update(paymentsTable).set({ status: "completed" }).where(eq(paymentsTable.id, payment.id));
      res.json({
        mode: "mock",
        paymentId: payment.id,
        checkoutUrl: `${successUrl}?paymentId=${payment.id}&mock=1`,
        message: "iyzico yapılandırılmamış. IYZICO_API_KEY ve IYZICO_SECRET_KEY ekleyin.",
      });
      return;
    }
    const result = await createIyzicoCheckout({
      price:        finalAmt.toFixed(2),
      paidPrice:    finalAmt.toFixed(2),
      currency:     "EUR",
      basketId:     `GBO-${payment.id}`,
      paymentGroup: type.includes("premium") || type.includes("business") ? "SUBSCRIPTION" : "PRODUCT",
      callbackUrl:  `${baseUrl}/api/payments/webhook/iyzico`,
      buyer: {
        id:                  String(userId ?? `guest-${payment.id}`),
        name:                userName    ?? "Misafir",
        surname:             userSurname ?? "Kullanıcı",
        email:               email       ?? "guest@gurbetone.app",
        identityNumber:      "74300864791",   // Sandbox test değeri
        registrationAddress: userAddress ?? "Türkiye",
        city:                userCity,
        country:             "Turkey",
      },
      billingAddress: {
        contactName: `${userName ?? "Misafir"} ${userSurname ?? "Kullanıcı"}`,
        city:    userCity,
        country: "Turkey",
        address: userAddress ?? "Türkiye",
      },
      basketItems: [{
        id:        String(payment.id),
        name:      label,
        category1: "Dijital Hizmet",
        itemType:  "VIRTUAL",
        price:     finalAmt.toFixed(2),
      }],
    });
    if (result.status === "success") {
      await db.update(paymentsTable).set({ iyzicoToken: result.token }).where(eq(paymentsTable.id, payment.id));
      res.json({ paymentId: payment.id, checkoutUrl: result.paymentPageUrl, token: result.token, mode: "iyzico" });
    } else {
      await db.update(paymentsTable).set({ status: "failed" }).where(eq(paymentsTable.id, payment.id));
      res.status(500).json({ error: result.errorMessage });
    }
    return;
  }

  // ── PAYTR ─────────────────────────────────────────────────────────────────
  if (provider === "paytr") {
    if (!isPaytrConfigured()) {
      await db.update(paymentsTable).set({ status: "completed" }).where(eq(paymentsTable.id, payment.id));
      res.json({
        mode: "mock",
        paymentId: payment.id,
        checkoutUrl: `${successUrl}?paymentId=${payment.id}&mock=1`,
        message: "PayTR yapılandırılmamış. PAYTR_MERCHANT_ID, PAYTR_MERCHANT_KEY, PAYTR_MERCHANT_SALT ekleyin.",
      });
      return;
    }
    const result = await createPaytrToken({
      orderId:       `GBO-${payment.id}`,
      email:         email ?? "guest@gurbetone.app",
      amount:        Math.round(finalAmt * 100),
      currency:      "EUR",
      userIp:        userIp ?? req.ip ?? "127.0.0.1",
      userName:      paytrUserName    ?? userName    ?? "Misafir Kullanıcı",
      userAddress:   paytrUserAddress ?? userAddress ?? "Türkiye",
      userPhone:     paytrUserPhone   ?? userPhone   ?? "05000000000",
      basketItems:   [{ name: label, price: Math.round(finalAmt * 100), quantity: 1 }],
      successUrl:    `${successUrl}?paymentId=${payment.id}`,
      failUrl:       cancelUrl,
      noInstallment: 0,
    });
    if (result.status === "success") {
      await db.update(paymentsTable).set({ paytrOrderId: `GBO-${payment.id}` }).where(eq(paymentsTable.id, payment.id));
      res.json({ paymentId: payment.id, iframeUrl: result.iframeUrl, token: result.token, mode: "paytr" });
    } else {
      await db.update(paymentsTable).set({ status: "failed" }).where(eq(paymentsTable.id, payment.id));
      res.status(500).json({ error: result.errorMessage });
    }
    return;
  }

  res.status(400).json({ error: `Geçersiz provider: ${provider}` });
});

// ─── POST /api/payments/webhook/stripe ────────────────────────────────────────
router.post("/payments/webhook/stripe", async (req, res): Promise<void> => {
  const sig = req.headers["stripe-signature"] as string;
  const event = constructStripeEvent(req.body as Buffer, sig);

  if (!event) {
    // Webhook secret yoksa test modunda geçmesine izin ver
    if (!process.env.STRIPE_WEBHOOK_SECRET) {
      res.json({ received: true, mode: "mock" });
      return;
    }
    res.status(400).json({ error: "Geçersiz Stripe imzası" });
    return;
  }

  const session = event.data.object as any;
  const paymentId = parseInt(session.metadata?.paymentId || "0");

  if (event.type === "checkout.session.completed") {
    if (paymentId) {
      await db.update(paymentsTable).set({
        status: "completed",
        stripeSessionId: session.id,
        stripePaymentIntentId: session.payment_intent ?? null,
        stripeSubscriptionId: session.subscription ?? null,
        updatedAt: new Date(),
      }).where(eq(paymentsTable.id, paymentId));

      // Premium üyelik oluştur / güncelle
      const type   = session.metadata?.type ?? "";
      const userId = parseInt(session.metadata?.userId || "0");
      if (userId && (type.includes("premium") || type.includes("business"))) {
        const tier   = type.includes("business") ? "business" : "premium";
        const period = type.includes("yearly") ? "yearly" : "monthly";
        const now    = new Date();
        const end    = new Date(now);
        if (period === "yearly") end.setFullYear(end.getFullYear() + 1);
        else end.setMonth(end.getMonth() + 1);

        const existing = await db.select().from(premiumMembershipsTable)
          .where(eq(premiumMembershipsTable.userId, userId)).limit(1);

        if (existing.length > 0) {
          await db.update(premiumMembershipsTable).set({
            tier, billingPeriod: period, status: "active",
            stripeSubscriptionId: session.subscription ?? null,
            currentPeriodStart: now, currentPeriodEnd: end, updatedAt: new Date(),
          }).where(eq(premiumMembershipsTable.userId, userId));
        } else {
          await db.insert(premiumMembershipsTable).values({
            userId, tier, provider: "stripe", status: "active",
            billingPeriod: period,
            priceAmount: PAYMENT_META[type]?.amount ?? 0,
            stripeSubscriptionId: session.subscription ?? null,
            currentPeriodStart: now, currentPeriodEnd: end,
          });
        }
      }
    }
  }

  if (event.type === "checkout.session.expired") {
    if (paymentId) {
      await db.update(paymentsTable)
        .set({ status: "failed", updatedAt: new Date() })
        .where(eq(paymentsTable.id, paymentId));
    }
  }

  if (event.type === "customer.subscription.deleted") {
    const sub = event.data.object as any;
    if (sub.id) {
      await db.update(premiumMembershipsTable)
        .set({ status: "cancelled", cancelAtPeriodEnd: false, updatedAt: new Date() })
        .where(eq(premiumMembershipsTable.stripeSubscriptionId, sub.id));
    }
  }

  if (event.type === "invoice.payment_failed") {
    const inv = event.data.object as any;
    if (inv.subscription) {
      await db.update(premiumMembershipsTable)
        .set({ status: "past_due", updatedAt: new Date() })
        .where(eq(premiumMembershipsTable.stripeSubscriptionId, inv.subscription));
    }
  }

  res.json({ received: true });
});

// ─── POST /api/payments/webhook/iyzico ────────────────────────────────────────
router.post("/payments/webhook/iyzico", async (req, res): Promise<void> => {
  const { token } = req.body as { token?: string };
  if (!token) { res.status(400).json({ error: "token eksik" }); return; }

  const result = await retrieveIyzicoCheckout(token);

  if (result.status === "success" && result.paymentId) {
    // Token'dan payment kaydını bul
    await db.update(paymentsTable).set({
      status: "completed",
      iyzicoPaymentId: result.paymentId,
      updatedAt: new Date(),
    }).where(eq(paymentsTable.iyzicoToken, token));
  } else {
    await db.update(paymentsTable).set({
      status: "failed", updatedAt: new Date(),
    }).where(eq(paymentsTable.iyzicoToken, token));
  }

  // iyzico OK yanıtı bekliyor
  res.send("OK");
});

// ─── POST /api/payments/webhook/paytr ─────────────────────────────────────────
router.post("/payments/webhook/paytr", async (req, res): Promise<void> => {
  const params = req.body as Record<string, string>;

  if (!verifyPaytrNotification(params)) {
    res.status(400).send("PAYTR_VERIFICATION_FAILED");
    return;
  }

  const { merchant_oid, status } = params;
  if (!merchant_oid) { res.status(400).send("MERCHANT_OID_MISSING"); return; }

  const newStatus = status === "success" ? "completed" : "failed";
  await db.update(paymentsTable).set({
    status: newStatus, updatedAt: new Date(),
  }).where(eq(paymentsTable.paytrOrderId, merchant_oid));

  // PayTR OK yanıtı bekliyor
  res.send("OK");
});

// ─── GET /api/payments/history ────────────────────────────────────────────────
router.get("/payments/history", async (req, res): Promise<void> => {
  const userId = parseInt((req.query.userId as string) || "0");
  if (!userId) { res.status(400).json({ error: "userId gerekli" }); return; }

  const history = await db.select().from(paymentsTable)
    .where(eq(paymentsTable.userId, userId))
    .orderBy(desc(paymentsTable.createdAt))
    .limit(50);

  res.json(history);
});

// ─── GET /api/payments/premium-status ─────────────────────────────────────────
router.get("/payments/premium-status", async (req, res): Promise<void> => {
  const userId = parseInt((req.query.userId as string) || "0");
  if (!userId) { res.json({ active: false, tier: null }); return; }

  const [membership] = await db.select().from(premiumMembershipsTable)
    .where(and(
      eq(premiumMembershipsTable.userId, userId),
      eq(premiumMembershipsTable.status, "active"),
    )).limit(1);

  if (!membership) { res.json({ active: false, tier: null }); return; }

  const now     = new Date();
  const expired = membership.currentPeriodEnd && membership.currentPeriodEnd < now;
  if (expired) {
    await db.update(premiumMembershipsTable).set({ status: "expired", updatedAt: new Date() })
      .where(eq(premiumMembershipsTable.id, membership.id));
    res.json({ active: false, tier: null });
    return;
  }

  res.json({
    active: true,
    tier: membership.tier,
    billingPeriod: membership.billingPeriod,
    provider: membership.provider,
    currentPeriodEnd: membership.currentPeriodEnd,
    cancelAtPeriodEnd: membership.cancelAtPeriodEnd,
  });
});

// ─── GET /api/payments/invoice/:id ────────────────────────────────────────────
router.get("/payments/invoice/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).send("Geçersiz ID"); return; }

  const [payment] = await db.select().from(paymentsTable).where(eq(paymentsTable.id, id));
  if (!payment) { res.status(404).send("Fatura bulunamadı"); return; }

  const date   = new Date(payment.createdAt).toLocaleDateString("tr-TR", { day:"2-digit", month:"long", year:"numeric" });
  const status = payment.status === "completed" ? "✅ Ödendi" : payment.status === "pending" ? "⏳ Bekliyor" : "❌ Başarısız";
  const providerLabel: Record<string, string> = { stripe:"Stripe (Kredi/Banka Kartı)", whop:"Whop", iyzico:"iyzico", paytr:"PayTR" };

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Content-Disposition", `inline; filename="fatura-${payment.invoiceNumber}.html"`);
  res.send(`<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <title>Fatura ${payment.invoiceNumber ?? payment.id} — GurbetOne</title>
  <style>
    *{margin:0;padding:0;box-sizing:border-box}
    body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#f8fafc;color:#1e293b;padding:24px}
    .card{background:#fff;border-radius:16px;padding:32px;max-width:600px;margin:0 auto;box-shadow:0 2px 16px rgba(0,0,0,.08)}
    .header{display:flex;align-items:center;justify-content:space-between;border-bottom:2px solid #f0b429;padding-bottom:20px;margin-bottom:24px}
    .logo{font-size:22px;font-weight:900;color:#1b3a7a}
    .logo span{color:#f0b429}
    .invoice-no{font-size:13px;color:#64748b;text-align:right}
    .invoice-no strong{display:block;font-size:18px;color:#1e293b}
    .row{display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid #f1f5f9}
    .row:last-child{border-bottom:none}
    .label{color:#64748b;font-size:14px}
    .value{font-weight:600;font-size:14px;text-align:right}
    .total{background:#1b3a7a;color:#fff;border-radius:12px;padding:16px 20px;display:flex;justify-content:space-between;align-items:center;margin-top:20px}
    .total .t-label{font-size:14px;opacity:.8}
    .total .t-value{font-size:24px;font-weight:900;color:#f0b429}
    .footer{text-align:center;margin-top:24px;color:#94a3b8;font-size:12px}
    @media print{body{padding:0}.card{box-shadow:none;border-radius:0}}
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <div class="logo">Gurbet<span>One</span></div>
      <div class="invoice-no">
        <span>Fatura No</span>
        <strong>${payment.invoiceNumber ?? `#${payment.id}`}</strong>
      </div>
    </div>
    <div class="row"><span class="label">Tarih</span><span class="value">${date}</span></div>
    <div class="row"><span class="label">Hizmet</span><span class="value">${(payment.metadata as any)?.label ?? payment.type}</span></div>
    <div class="row"><span class="label">Ödeme Yöntemi</span><span class="value">${providerLabel[payment.provider] ?? payment.provider}</span></div>
    <div class="row"><span class="label">Durum</span><span class="value">${status}</span></div>
    ${payment.email ? `<div class="row"><span class="label">E-posta</span><span class="value">${payment.email}</span></div>` : ""}
    <div class="total">
      <span class="t-label">Toplam Tutar</span>
      <span class="t-value">€${payment.amount.toFixed(2)}</span>
    </div>
    <div class="footer">
      GurbetOne · Almanya'daki Türklerin Platformu<br/>
      Bu belge dijital fatura kaydıdır. Sorularınız için: destek@gurbetone.app
    </div>
  </div>
  <div style="text-align:center;margin-top:16px">
    <button onclick="window.print()" style="background:#1b3a7a;color:#fff;border:none;padding:12px 24px;border-radius:8px;cursor:pointer;font-weight:700">🖨 Yazdır / PDF Kaydet</button>
  </div>
</body>
</html>`);
});

// ─── GET /api/payments/stats ───────────────────────────────────────────────────
router.get("/payments/stats", async (_req, res): Promise<void> => {
  const now           = new Date();
  const startOfMonth  = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfDay    = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const [total] = await db.select({
    revenue: sql<number>`coalesce(sum(${paymentsTable.amount}),0)`,
    count:   sql<number>`count(*)`,
  }).from(paymentsTable).where(eq(paymentsTable.status, "completed"));

  const [monthly] = await db.select({
    revenue: sql<number>`coalesce(sum(${paymentsTable.amount}),0)`,
    count:   sql<number>`count(*)`,
  }).from(paymentsTable).where(and(eq(paymentsTable.status,"completed"), gte(paymentsTable.createdAt, startOfMonth)));

  const [today] = await db.select({
    revenue: sql<number>`coalesce(sum(${paymentsTable.amount}),0)`,
    count:   sql<number>`count(*)`,
  }).from(paymentsTable).where(and(eq(paymentsTable.status,"completed"), gte(paymentsTable.createdAt, startOfDay)));

  const [activePremium] = await db.select({ count: sql<number>`count(*)` })
    .from(premiumMembershipsTable).where(eq(premiumMembershipsTable.status,"active"));

  const [pendingPayments] = await db.select({ count: sql<number>`count(*)` })
    .from(paymentsTable).where(eq(paymentsTable.status,"pending"));

  res.json({
    totalRevenue:   Number(total?.revenue ?? 0),
    totalCount:     Number(total?.count   ?? 0),
    monthlyRevenue: Number(monthly?.revenue ?? 0),
    monthlyCount:   Number(monthly?.count   ?? 0),
    todayRevenue:   Number(today?.revenue ?? 0),
    todayCount:     Number(today?.count   ?? 0),
    activePremium:  Number(activePremium?.count ?? 0),
    pendingPayments:Number(pendingPayments?.count ?? 0),
    providers: {
      stripe: isStripeConfigured(),
      iyzico: isIyzicoConfigured(),
      paytr:  isPaytrConfigured(),
      whop:   !!(process.env.WHOP_PLAN_PREMIUM || process.env.WHOP_PLAN_BUSINESS),
    },
  });
});

export default router;
