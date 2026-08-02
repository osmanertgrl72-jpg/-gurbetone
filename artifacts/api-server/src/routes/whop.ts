import { Router, Request, Response } from 'express';
import { getWhopClient } from '../lib/whopClient';

const router = Router();

const COMPANY_ID = process.env.WHOP_COMPANY_ID ?? 'biz_mq2nWbR4AjIBlZ';

// Plan IDs — set these after creating plans on whop.com
const PLAN_IDS: Record<string, string | undefined> = {
  premium:  process.env.WHOP_PLAN_PREMIUM,   // e.g. plan_xxx
  business: process.env.WHOP_PLAN_BUSINESS,  // e.g. plan_xxx
};

// ── POST /api/whop/checkout ───────────────────────────────────────────────────
// Body: { tier: "premium" | "business" }
// Returns: { checkout_url: string }
router.post('/checkout', async (req: Request, res: Response) => {
  const { tier } = req.body as { tier?: string };
  if (!tier || !PLAN_IDS[tier]) {
    return res.status(400).json({
      error: tier
        ? `Plan "${tier}" henüz yapılandırılmadı. WHOP_PLAN_${tier.toUpperCase()} ortam değişkenini ayarlayın.`
        : 'tier parametresi gerekli (premium veya business)',
    });
  }

  const planId = PLAN_IDS[tier]!;

  try {
    const client = await getWhopClient();
    const baseUrl = req.headers.origin ?? process.env.REPLIT_DEV_DOMAIN
      ? `https://${process.env.REPLIT_DEV_DOMAIN}`
      : 'http://localhost:3000';

    const config = await (client as any).checkout_configurations?.create({
      plan_id: planId,
      redirect_url: `${baseUrl}/premium/basarili?tier=${tier}`,
      metadata: { tier, source: 'gurbetone' },
    });

    if (!config?.purchase_url) {
      throw new Error('Whop checkout URL alınamadı');
    }

    return res.json({ checkout_url: config.purchase_url });
  } catch (err: any) {
    console.error('Whop checkout error:', err);
    return res.status(500).json({ error: err.message ?? 'Ödeme sayfası oluşturulamadı' });
  }
});

// ── GET /api/whop/status ──────────────────────────────────────────────────────
router.get('/status', (_req: Request, res: Response) => {
  res.json({
    company_id: COMPANY_ID,
    plans_configured: {
      premium:  !!PLAN_IDS.premium,
      business: !!PLAN_IDS.business,
    },
    message: !PLAN_IDS.premium && !PLAN_IDS.business
      ? 'Whop.com üzerinde planları oluşturun ve WHOP_PLAN_PREMIUM / WHOP_PLAN_BUSINESS ortam değişkenlerini ayarlayın.'
      : 'Hazır',
  });
});

// ── GET /api/whop/payments ────────────────────────────────────────────────────
router.get('/payments', async (_req: Request, res: Response) => {
  try {
    const client = await getWhopClient();
    const payments = await (client as any).payments?.list({ company_id: COMPANY_ID });
    return res.json({ payments: payments?.data ?? [] });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
