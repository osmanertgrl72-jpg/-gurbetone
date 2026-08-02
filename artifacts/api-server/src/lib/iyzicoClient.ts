/**
 * iyzico Ödeme Entegrasyonu
 * Türkiye'deki kullanıcılar için iyzico sanal POS.
 * 
 * Ortam değişkenleri:
 *   IYZICO_API_KEY      — iyzico API anahtarı
 *   IYZICO_SECRET_KEY   — iyzico gizli anahtar
 *   IYZICO_BASE_URL     — Sandbox: https://sandbox-api.iyzipay.com
 *                         Canlı:   https://api.iyzipay.com
 * 
 * Dokümantasyon: https://dev.iyzipay.com
 */

import crypto from "crypto";

export const isIyzicoConfigured = () =>
  !!(process.env.IYZICO_API_KEY && process.env.IYZICO_SECRET_KEY);

export const isIyzicoSandbox = () =>
  (process.env.IYZICO_BASE_URL ?? "").includes("sandbox");

function getConfig() {
  return {
    apiKey:    process.env.IYZICO_API_KEY    ?? "",
    secretKey: process.env.IYZICO_SECRET_KEY ?? "",
    baseUrl:   process.env.IYZICO_BASE_URL   ?? "https://sandbox-api.iyzipay.com",
  };
}

/** iyzico HMAC-SHA256 Authorization header oluşturur */
function buildAuthHeader(uri: string, body: string): string {
  const { apiKey, secretKey } = getConfig();
  const randomKey  = crypto.randomBytes(8).toString("hex");
  const rawString  = `${secretKey}${randomKey}${body}`;
  const hash       = crypto.createHmac("sha256", secretKey).update(rawString, "utf8").digest("base64");
  const authString = `apiKey:${apiKey}&randomKey:${randomKey}&signature:${hash}`;
  return `IYZWSv2 ${Buffer.from(authString).toString("base64")}`;
}

export interface IyzicoCheckoutRequest {
  price: string;                   // "9.99"
  paidPrice: string;               // "9.99" (komisyon dahil aynı tutar)
  currency: "EUR" | "TRY" | "USD";
  basketId: string;                // Sipariş ID'si
  paymentGroup: "SUBSCRIPTION" | "PRODUCT" | "LISTING_OR_SUBSCRIPTION";
  callbackUrl: string;             // Ödeme sonrası yönlenme
  buyer: {
    id: string;
    name: string;
    surname: string;
    email: string;
    identityNumber: string;        // TC Kimlik No (sandbox: "74300864791")
    registrationAddress: string;
    city: string;
    country: string;
  };
  billingAddress: {
    contactName: string;
    city: string;
    country: string;
    address: string;
  };
  basketItems: Array<{
    id: string;
    name: string;
    category1: string;
    itemType: "VIRTUAL" | "PHYSICAL";
    price: string;
  }>;
}

export interface IyzicoCheckoutResult {
  status: "success" | "failure";
  paymentPageUrl?: string;
  token?: string;
  errorCode?: string;
  errorMessage?: string;
}

/** iyzico Checkout Form başlatır — ödeme sayfası URL'si döner */
export async function createIyzicoCheckout(req: IyzicoCheckoutRequest): Promise<IyzicoCheckoutResult> {
  const cfg = getConfig();
  const uri = "/payment/iyzipos/checkoutform/initialize";
  const body = JSON.stringify({
    locale: "tr",
    conversationId: req.basketId,
    price: req.price,
    paidPrice: req.paidPrice,
    currency: req.currency,
    basketId: req.basketId,
    paymentGroup: req.paymentGroup,
    callbackUrl: req.callbackUrl,
    enabledInstallments: [1, 2, 3, 6, 9],
    buyer: req.buyer,
    billingAddress: req.billingAddress,
    basketItems: req.basketItems,
  });

  const resp = await fetch(`${cfg.baseUrl}${uri}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: buildAuthHeader(uri, body),
    },
    body,
    signal: AbortSignal.timeout(15_000),
  });

  const data = await resp.json() as any;

  if (data.status === "success") {
    return {
      status: "success",
      paymentPageUrl: data.paymentPageUrl,
      token: data.token,
    };
  }
  return {
    status: "failure",
    errorCode: data.errorCode,
    errorMessage: data.errorMessage ?? "iyzico ödeme başlatılamadı",
  };
}

/** iyzico Checkout Form sonucunu doğrular */
export async function retrieveIyzicoCheckout(token: string): Promise<{
  status: "success" | "failure";
  paymentId?: string;
  paidPrice?: string;
  errorMessage?: string;
}> {
  const cfg = getConfig();
  const uri  = "/payment/iyzipos/checkoutform/auth/ecom/detail";
  const body = JSON.stringify({ locale: "tr", token });

  const resp = await fetch(`${cfg.baseUrl}${uri}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: buildAuthHeader(uri, body),
    },
    body,
    signal: AbortSignal.timeout(15_000),
  });

  const data = await resp.json() as any;
  if (data.status === "success") {
    return { status: "success", paymentId: String(data.paymentId), paidPrice: data.paidPrice };
  }
  return { status: "failure", errorMessage: data.errorMessage };
}
