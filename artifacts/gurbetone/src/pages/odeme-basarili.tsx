import React, { useEffect, useState } from "react";
import { Link, useSearch } from "wouter";
import { CheckCircle, Receipt, Crown, Building2, Star } from "lucide-react";

interface PaymentInfo {
  id: number;
  type: string;
  amount: number;
  currency: string;
  status: string;
  metadata: { label?: string } | null;
}

const TYPE_ICONS: Record<string, string> = {
  premium_monthly:  "👑",
  premium_yearly:   "👑",
  business_monthly: "🏢",
  business_yearly:  "🏢",
  listing_featured: "⭐",
  listing_showcase: "🌟",
  ad_starter:       "📢",
  ad_growth:        "📢",
  ad_premium:       "📢",
};

export default function OdemeBasariliPage() {
  const search    = useSearch();
  const params    = new URLSearchParams(search);
  const paymentId = params.get("paymentId");
  const isMock    = params.get("mock") === "1";

  const [payment, setPayment] = useState<PaymentInfo | null>(null);

  useEffect(() => {
    if (!paymentId) return;
    const base = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";
    fetch(`${base}/api/payments/history?userId=1`)
      .then(r => r.json())
      .then((list: PaymentInfo[]) => {
        const found = list.find(p => p.id === parseInt(paymentId));
        if (found) setPayment(found);
      })
      .catch(() => {});
  }, [paymentId]);

  const icon  = payment ? (TYPE_ICONS[payment.type] ?? "✅") : "✅";
  const label = payment?.metadata?.label ?? "Ödeme";

  return (
    <div className="flex flex-col w-full min-h-screen items-center justify-center px-5 py-12 bg-gradient-to-b from-blue-50 to-background">
      <div className="w-full max-w-sm text-center">
        {/* Animated icon */}
        <div className="relative mx-auto w-24 h-24 mb-6">
          <div className="absolute inset-0 bg-green-100 rounded-full animate-ping opacity-30" />
          <div className="relative w-24 h-24 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center shadow-xl text-4xl">
            {icon}
          </div>
          <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center shadow-md">
            <CheckCircle className="w-5 h-5 text-white" />
          </div>
        </div>

        <h1 className="text-3xl font-extrabold mb-2">Ödeme Başarılı! 🎉</h1>
        <p className="text-muted-foreground text-sm mb-5">
          <strong className="text-foreground">{label}</strong> satın alındı.
        </p>

        {isMock && (
          <div className="mb-4 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2 font-medium">
            Test modu — gerçek para tahsil edilmedi.
          </div>
        )}

        {payment && (
          <div className="my-5 p-5 bg-white rounded-3xl shadow-md border">
            <p className="text-muted-foreground text-sm mb-1">Ödenen Tutar</p>
            <p className="text-4xl font-extrabold text-primary">€{payment.amount.toFixed(2)}</p>
          </div>
        )}

        <div className="space-y-3 mt-4">
          {paymentId && (
            <a
              href={`${import.meta.env.BASE_URL?.replace(/\/$/, "") || ""}/api/payments/invoice/${paymentId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl border-2 border-primary text-primary font-bold text-sm hover:bg-primary/5 transition-colors"
            >
              <Receipt className="w-4 h-4" /> Faturayı Görüntüle
            </a>
          )}
          <Link href="/odeme-gecmisi"
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-muted font-bold text-sm hover:bg-muted/70 transition-colors">
            Tüm Ödemeler
          </Link>
          <Link href="/"
            className="w-full flex items-center justify-center py-3.5 rounded-2xl font-extrabold text-sm text-white"
            style={{ background: "linear-gradient(135deg,#1B3A7A,#2563EB)" }}>
            Ana Sayfaya Dön
          </Link>
        </div>

        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
          <span>GurbetOne Premium Üyesi oldun</span>
          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
        </div>
      </div>
    </div>
  );
}
