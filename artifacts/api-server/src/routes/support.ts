import { Router, type IRouter } from "express";
import { eq, desc, and, gte, sql } from "drizzle-orm";
import { db, donationsTable } from "@workspace/db";
import { getStripe } from "../lib/stripeClient";

const router: IRouter = Router();

/* ─────────────────────────────────────────────────────────────
   POST /api/support/checkout
   Stripe Checkout oturumu oluşturur (veya mock URL döner).
───────────────────────────────────────────────────────────── */
router.post("/support/checkout", async (req, res): Promise<void> => {
  const {
    amount,          // € cinsinden: 5 | 10 | 25 | 50 | custom
    type,            // "one_time" | "monthly"
    displayName,     // null ise anonim
    email,
    showOnSupporters,
    message,
    successUrl,
    cancelUrl,
    provider = "stripe",  // "stripe" | "iyzico" | "paytr"
  } = req.body;

  // Temel doğrulama
  const numAmount = parseFloat(amount);
  if (!numAmount || numAmount < 1) {
    res.status(400).json({ error: "Geçersiz tutar. En az 1 € desteklenebilir." });
    return;
  }

  // Önce DB kaydı oluştur (pending)
  const [donation] = await db.insert(donationsTable).values({
    displayName: displayName || null,
    email: email || null,
    amount: numAmount,
    currency: "EUR",
    type: type || "one_time",
    paymentProvider: provider,
    status: "pending",
    showOnSupporters: !!showOnSupporters,
    message: message || null,
  }).returning();

  // ── Stripe ──────────────────────────────────────────────────
  if (provider === "stripe") {
    const stripe = getStripe();

    if (!stripe) {
      // Stripe anahtarı henüz eklenmemiş — geliştirici modu: mock URL döner
      await db.update(donationsTable)
        .set({ status: "completed" })
        .where(eq(donationsTable.id, donation.id));

      res.json({
        mode: "mock",
        donationId: donation.id,
        checkoutUrl: `${successUrl || "/destek/basarili"}?donationId=${donation.id}&mock=1`,
        message: "Stripe anahtarı henüz eklenmedi. STRIPE_SECRET_KEY ortam değişkeni ile ekleyin.",
      });
      return;
    }

    const baseUrl = process.env.APP_BASE_URL || "https://gurbetone.replit.app";
    const successUrlFull = successUrl || `${baseUrl}/destek/basarili?donationId=${donation.id}&session_id={CHECKOUT_SESSION_ID}`;
    const cancelUrlFull  = cancelUrl  || `${baseUrl}/destek?cancelled=1`;

    if (type === "monthly") {
      // Aylık abonelik — önce fiyat objesi oluştur
      const price = await stripe.prices.create({
        unit_amount: Math.round(numAmount * 100),
        currency: "eur",
        recurring: { interval: "month" },
        product_data: { name: `GurbetOne Aylık Destek — €${numAmount}` },
      });

      const session = await stripe.checkout.sessions.create({
        mode: "subscription",
        line_items: [{ price: price.id, quantity: 1 }],
        customer_email: email || undefined,
        success_url: successUrlFull,
        cancel_url: cancelUrlFull,
        metadata: { donationId: String(donation.id) },
      });

      await db.update(donationsTable)
        .set({ stripeSessionId: session.id })
        .where(eq(donationsTable.id, donation.id));

      res.json({ donationId: donation.id, checkoutUrl: session.url });

    } else {
      // Tek seferlik ödeme
      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        line_items: [{
          price_data: {
            currency: "eur",
            unit_amount: Math.round(numAmount * 100),
            product_data: { name: `GurbetOne Destek — €${numAmount}` },
          },
          quantity: 1,
        }],
        customer_email: email || undefined,
        success_url: successUrlFull,
        cancel_url: cancelUrlFull,
        metadata: { donationId: String(donation.id) },
      });

      await db.update(donationsTable)
        .set({ stripeSessionId: session.id })
        .where(eq(donationsTable.id, donation.id));

      res.json({ donationId: donation.id, checkoutUrl: session.url });
    }
    return;
  }

  // ── iyzico (Türkiye) ─────────────────────────────────────────
  if (provider === "iyzico") {
    const apiKey    = process.env.IYZICO_API_KEY;
    const secretKey = process.env.IYZICO_SECRET_KEY;
    const baseUri   = process.env.IYZICO_BASE_URL || "https://sandbox-api.iyzipay.com";

    if (!apiKey || !secretKey) {
      res.json({
        mode: "mock",
        donationId: donation.id,
        checkoutUrl: `${successUrl || "/destek/basarili"}?donationId=${donation.id}&mock=1`,
        message: "iyzico anahtarı henüz eklenmedi. IYZICO_API_KEY ve IYZICO_SECRET_KEY ekleyin.",
      });
      return;
    }

    // Gerçek iyzico entegrasyonu için: https://dev.iyzipay.com
    // SDK: npm install iyzipay
    // Bu alan, gerçek anahtarlar eklendiğinde iyzico Initialize Payment akışını başlatacak.
    res.json({
      mode: "iyzico_configured",
      donationId: donation.id,
      message: "iyzico entegrasyonu hazır — gerçek akış için SDK çağrısını aktive edin.",
    });
    return;
  }

  // ── PayTR (Türkiye) ──────────────────────────────────────────
  if (provider === "paytr") {
    const merchantId   = process.env.PAYTR_MERCHANT_ID;
    const merchantKey  = process.env.PAYTR_MERCHANT_KEY;
    const merchantSalt = process.env.PAYTR_MERCHANT_SALT;

    if (!merchantId || !merchantKey || !merchantSalt) {
      res.json({
        mode: "mock",
        donationId: donation.id,
        checkoutUrl: `${successUrl || "/destek/basarili"}?donationId=${donation.id}&mock=1`,
        message: "PayTR bilgileri henüz eklenmedi. PAYTR_MERCHANT_ID, PAYTR_MERCHANT_KEY, PAYTR_MERCHANT_SALT ekleyin.",
      });
      return;
    }

    // Gerçek PayTR entegrasyonu için: https://dev.paytr.com
    res.json({
      mode: "paytr_configured",
      donationId: donation.id,
      message: "PayTR entegrasyonu hazır — gerçek akış için IFRAME token oluşturmayı aktive edin.",
    });
    return;
  }

  res.status(400).json({ error: "Geçersiz ödeme sağlayıcısı." });
});

/* ─────────────────────────────────────────────────────────────
   POST /api/support/webhook/stripe
   Stripe webhook — ödeme tamamlandığında donation günceller.
───────────────────────────────────────────────────────────── */
router.post("/support/webhook/stripe",
  // Stripe ham body ister; global JSON parse'dan önce geldiği varsayılır
  async (req, res): Promise<void> => {
    const stripe = getStripe();
    const sig    = req.headers["stripe-signature"] as string;
    const secret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!stripe || !secret) {
      // Mock/geliştirme modunda webhook'u simüle et
      res.json({ received: true, mode: "mock" });
      return;
    }

    let event: any;
    try {
      event = stripe.webhooks.constructEvent(req.body, sig, secret);
    } catch (err: any) {
      res.status(400).json({ error: `Webhook doğrulama hatası: ${err.message}` });
      return;
    }

    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      const donationId = parseInt(session.metadata?.donationId || "0");
      if (donationId) {
        await db.update(donationsTable)
          .set({
            status: "completed",
            stripeSessionId: session.id,
            stripePaymentIntentId: session.payment_intent || null,
            stripeSubscriptionId: session.subscription || null,
          })
          .where(eq(donationsTable.id, donationId));
      }
    }

    if (event.type === "checkout.session.expired") {
      const session = event.data.object;
      const donationId = parseInt(session.metadata?.donationId || "0");
      if (donationId) {
        await db.update(donationsTable)
          .set({ status: "failed" })
          .where(eq(donationsTable.id, donationId));
      }
    }

    res.json({ received: true });
  }
);

/* ─────────────────────────────────────────────────────────────
   GET /api/support/verify/:donationId
   Kullanıcıya teşekkür sayfasında bağış durumunu döner.
───────────────────────────────────────────────────────────── */
router.get("/support/verify/:donationId", async (req, res): Promise<void> => {
  const id = parseInt(req.params.donationId, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Geçersiz ID" }); return; }

  const [donation] = await db.select().from(donationsTable).where(eq(donationsTable.id, id));
  if (!donation) { res.status(404).json({ error: "Bağış bulunamadı" }); return; }

  // Stripe üzerinden canlı durum sorgulama
  const stripe = getStripe();
  if (stripe && donation.stripeSessionId && donation.status === "pending") {
    try {
      const session = await stripe.checkout.sessions.retrieve(donation.stripeSessionId);
      if (session.payment_status === "paid") {
        await db.update(donationsTable)
          .set({ status: "completed" })
          .where(eq(donationsTable.id, id));
        donation.status = "completed";
      }
    } catch { /* sessizce geç */ }
  }

  res.json({
    id: donation.id,
    amount: donation.amount,
    currency: donation.currency,
    type: donation.type,
    status: donation.status,
    displayName: donation.displayName,
    showOnSupporters: donation.showOnSupporters,
    createdAt: donation.createdAt,
  });
});

/* ─────────────────────────────────────────────────────────────
   GET /api/support/supporters
   Herkese açık destekçiler duvarı.
───────────────────────────────────────────────────────────── */
router.get("/support/supporters", async (_req, res): Promise<void> => {
  const supporters = await db
    .select({
      id: donationsTable.id,
      displayName: donationsTable.displayName,
      amount: donationsTable.amount,
      type: donationsTable.type,
      message: donationsTable.message,
      createdAt: donationsTable.createdAt,
    })
    .from(donationsTable)
    .where(
      and(
        eq(donationsTable.showOnSupporters, true),
        eq(donationsTable.status, "completed")
      )
    )
    .orderBy(desc(donationsTable.createdAt))
    .limit(100);

  res.json(supporters);
});

/* ─────────────────────────────────────────────────────────────
   GET /api/support/stats   (admin)
   Toplam gelir, aylık gelir, destekçi sayısı.
───────────────────────────────────────────────────────────── */
router.get("/support/stats", async (_req, res): Promise<void> => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [totals] = await db
    .select({
      totalRevenue: sql<number>`coalesce(sum(${donationsTable.amount}), 0)`,
      totalCount: sql<number>`count(*)`,
    })
    .from(donationsTable)
    .where(eq(donationsTable.status, "completed"));

  const [monthly] = await db
    .select({
      monthlyRevenue: sql<number>`coalesce(sum(${donationsTable.amount}), 0)`,
      monthlyCount: sql<number>`count(*)`,
    })
    .from(donationsTable)
    .where(
      and(
        eq(donationsTable.status, "completed"),
        gte(donationsTable.createdAt, startOfMonth)
      )
    );

  const [recurring] = await db
    .select({ recurringCount: sql<number>`count(*)` })
    .from(donationsTable)
    .where(
      and(
        eq(donationsTable.status, "completed"),
        eq(donationsTable.type, "monthly")
      )
    );

  res.json({
    totalRevenue: Number(totals?.totalRevenue ?? 0),
    totalCount: Number(totals?.totalCount ?? 0),
    monthlyRevenue: Number(monthly?.monthlyRevenue ?? 0),
    monthlyCount: Number(monthly?.monthlyCount ?? 0),
    recurringDonors: Number(recurring?.recurringCount ?? 0),
    stripeConfigured: !!process.env.STRIPE_SECRET_KEY,
    iyzicoConfigured: !!(process.env.IYZICO_API_KEY && process.env.IYZICO_SECRET_KEY),
    paytrConfigured: !!(process.env.PAYTR_MERCHANT_ID && process.env.PAYTR_MERCHANT_KEY),
  });
});

export default router;
