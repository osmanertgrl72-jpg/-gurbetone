/**
 * PayTR Ödeme Entegrasyonu
 * Türkiye'deki kullanıcılar için PayTR sanal POS (iFrame API).
 * 
 * Ortam değişkenleri:
 *   PAYTR_MERCHANT_ID    — PayTR Merchant ID
 *   PAYTR_MERCHANT_KEY   — PayTR Merchant Key  
 *   PAYTR_MERCHANT_SALT  — PayTR Merchant Salt
 * 
 * Dokümantasyon: https://dev.paytr.com
 */

import crypto from "crypto";

export const isPaytrConfigured = () =>
  !!(process.env.PAYTR_MERCHANT_ID && process.env.PAYTR_MERCHANT_KEY && process.env.PAYTR_MERCHANT_SALT);

function getConfig() {
  return {
    merchantId:   process.env.PAYTR_MERCHANT_ID   ?? "",
    merchantKey:  process.env.PAYTR_MERCHANT_KEY  ?? "",
    merchantSalt: process.env.PAYTR_MERCHANT_SALT ?? "",
  };
}

export interface PaytrCheckoutRequest {
  orderId: string;          // Benzersiz sipariş numarası (maks 64 karakter)
  email: string;
  amount: number;           // Kuruş cinsinden (9.99 EUR → 999)
  currency: "EUR" | "TRY" | "USD" | "GBP";
  userIp: string;           // Müşteri IP
  userName: string;
  userAddress: string;
  userPhone: string;
  basketItems: Array<{
    name: string;
    price: number;          // Kuruş
    quantity: number;
  }>;
  successUrl: string;
  failUrl: string;
  noInstallment?: 0 | 1;   // 1 = taksit yok
  maxInstallment?: number; // Maksimum taksit sayısı
  testMode?: 0 | 1;        // 1 = test modu
  lang?: "tr" | "en";
}

export interface PaytrCheckoutResult {
  status: "success" | "failure";
  token?: string;          // iFrame'e gönderilecek token
  iframeUrl?: string;      // https://www.paytr.com/odeme/guvenli/{token}
  errorMessage?: string;
}

/** PayTR iFrame token oluşturur */
export async function createPaytrToken(req: PaytrCheckoutRequest): Promise<PaytrCheckoutResult> {
  const cfg = getConfig();
  if (!cfg.merchantId) {
    return { status: "failure", errorMessage: "PayTR yapılandırılmamış. PAYTR_MERCHANT_ID, PAYTR_MERCHANT_KEY, PAYTR_MERCHANT_SALT ekleyin." };
  }

  const basketJson = JSON.stringify(
    req.basketItems.map(i => [i.name, String(i.price), String(i.quantity)])
  );
  const basketEncoded = Buffer.from(basketJson).toString("base64");

  const noInstallment  = req.noInstallment  ?? 0;
  const maxInstallment = req.maxInstallment ?? 0;
  const testMode       = req.testMode       ?? (process.env.NODE_ENV !== "production" ? 1 : 0);
  const lang           = req.lang           ?? "tr";

  // HMAC token: sıralamayı PayTR dökümantasyonuna göre ayarlayın
  const hashStr = [
    cfg.merchantId,
    req.userIp,
    req.orderId,
    req.email,
    req.amount,
    basketEncoded,
    noInstallment,
    maxInstallment,
    req.currency,
    testMode,
    cfg.merchantSalt,
  ].join("");

  const token = crypto
    .createHmac("sha256", cfg.merchantKey)
    .update(hashStr)
    .digest("base64");

  const formData = new URLSearchParams({
    merchant_id:       cfg.merchantId,
    user_ip:           req.userIp,
    merchant_oid:      req.orderId,
    email:             req.email,
    payment_amount:    String(req.amount),
    paytr_token:       token,
    user_basket:       basketEncoded,
    no_installment:    String(noInstallment),
    max_installment:   String(maxInstallment),
    currency_type:     req.currency,
    test_mode:         String(testMode),
    lang:              lang,
    user_name:         req.userName,
    user_address:      req.userAddress,
    user_phone:        req.userPhone,
    merchant_ok_url:   req.successUrl,
    merchant_fail_url: req.failUrl,
    sync_mode:         "1",
    debug_on:          process.env.NODE_ENV !== "production" ? "1" : "0",
  });

  const resp = await fetch("https://www.paytr.com/odeme/api/get-token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: formData.toString(),
    signal: AbortSignal.timeout(15_000),
  });

  const data = await resp.json() as { status: string; token?: string; reason?: string };

  if (data.status === "success" && data.token) {
    return {
      status: "success",
      token: data.token,
      iframeUrl: `https://www.paytr.com/odeme/guvenli/${data.token}`,
    };
  }
  return { status: "failure", errorMessage: data.reason ?? "PayTR token alınamadı" };
}

/** PayTR'dan gelen bildirim hash'ini doğrular */
export function verifyPaytrNotification(params: Record<string, string>): boolean {
  const cfg = getConfig();
  const { merchant_oid, status, total_amount, hash } = params;
  if (!merchant_oid || !status || !total_amount || !hash) return false;

  const expected = crypto
    .createHmac("sha256", cfg.merchantKey)
    .update(`${cfg.merchantId}${merchant_oid}${total_amount}${status}${cfg.merchantSalt}`)
    .digest("base64");

  return hash === expected;
}
