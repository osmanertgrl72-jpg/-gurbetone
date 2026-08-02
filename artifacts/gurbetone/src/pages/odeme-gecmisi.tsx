import React, { useEffect, useState } from "react";
import { Link } from "wouter";
import {
  ChevronLeft, Receipt, ExternalLink, CheckCircle, Clock, XCircle,
  CreditCard, RefreshCw, Filter, ChevronDown
} from "lucide-react";

interface Payment {
  id: number;
  type: string;
  amount: number;
  currency: string;
  provider: string;
  status: string;
  invoiceNumber: string | null;
  metadata: { label?: string } | null;
  createdAt: string;
}

const TYPE_LABELS: Record<string, string> = {
  premium_monthly:  "Premium Üyelik (Aylık)",
  premium_yearly:   "Premium Üyelik (Yıllık)",
  business_monthly: "İşletme Planı (Aylık)",
  business_yearly:  "İşletme Planı (Yıllık)",
  listing_featured: "Öne Çıkan İlan",
  listing_showcase: "Vitrin İlan",
  ad_starter:       "Reklam - Başlangıç",
  ad_growth:        "Reklam - Büyüme",
  ad_premium:       "Reklam - Premium",
  support_one_time: "Gönüllü Destek",
  support_monthly:  "Aylık Destek",
};

const PROVIDER_LABELS: Record<string, string> = {
  stripe: "💳 Stripe",
  whop:   "🔗 Whop",
  iyzico: "🟠 iyzico",
  paytr:  "🟢 PayTR",
};

function StatusBadge({ status }: { status: string }) {
  if (status === "completed") return (
    <span className="flex items-center gap-1 text-[11px] font-bold bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
      <CheckCircle className="w-3 h-3" /> Ödendi
    </span>
  );
  if (status === "pending") return (
    <span className="flex items-center gap-1 text-[11px] font-bold bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">
      <Clock className="w-3 h-3" /> Bekliyor
    </span>
  );
  return (
    <span className="flex items-center gap-1 text-[11px] font-bold bg-red-100 text-red-700 px-2 py-0.5 rounded-full">
      <XCircle className="w-3 h-3" /> Başarısız
    </span>
  );
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("tr-TR", { day: "2-digit", month: "long", year: "numeric" });
}

function groupByMonth(payments: Payment[]) {
  const groups: Record<string, Payment[]> = {};
  for (const p of payments) {
    const key = new Date(p.createdAt).toLocaleDateString("tr-TR", { month: "long", year: "numeric" });
    if (!groups[key]) groups[key] = [];
    groups[key].push(p);
  }
  return Object.entries(groups);
}

export default function OdemeGecmisiPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState("");
  const [filter, setFilter]     = useState<"all" | "completed" | "pending" | "failed">("all");

  // Demo: userId=1 (gerçek auth bağlandığında context'ten alınacak)
  const userId = 1;

  async function load() {
    setLoading(true);
    setError("");
    try {
      const base = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";
      const r    = await fetch(`${base}/api/payments/history?userId=${userId}`);
      if (!r.ok) throw new Error("Yüklenemedi");
      const data = await r.json();
      setPayments(Array.isArray(data) ? data : []);
    } catch {
      setError("Ödeme geçmişi yüklenemedi.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const filtered = filter === "all" ? payments : payments.filter(p => p.status === filter);
  const groups   = groupByMonth(filtered);
  const totalPaid = payments.filter(p => p.status === "completed").reduce((s, p) => s + p.amount, 0);

  return (
    <div className="flex flex-col w-full min-h-screen bg-muted/20 pb-8">
      {/* Header */}
      <div className="bg-background pt-4 pb-4 px-5 border-b sticky top-0 z-10 flex items-center gap-3">
        <Link href="/profil" className="p-2 -ml-2 bg-muted rounded-full hover:bg-muted/80 transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-xl font-extrabold flex items-center gap-2 flex-1">
          <Receipt className="w-5 h-5 text-primary" /> Ödeme Geçmişi
        </h1>
        <button onClick={load} className="p-2 bg-muted rounded-full hover:bg-muted/80 transition-colors">
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
        </button>
      </div>

      {/* Özet */}
      <div className="mx-5 mt-5 grid grid-cols-2 gap-3">
        <div className="bg-background rounded-2xl p-4 border shadow-sm">
          <p className="text-xs text-muted-foreground mb-1">Toplam Ödenen</p>
          <p className="text-2xl font-extrabold text-primary">€{totalPaid.toFixed(2)}</p>
        </div>
        <div className="bg-background rounded-2xl p-4 border shadow-sm">
          <p className="text-xs text-muted-foreground mb-1">İşlem Sayısı</p>
          <p className="text-2xl font-extrabold">{payments.filter(p => p.status === "completed").length}</p>
        </div>
      </div>

      {/* Filtre */}
      <div className="mx-5 mt-4 flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {(["all","completed","pending","failed"] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
              filter === f ? "bg-primary text-primary-foreground" : "bg-background border text-muted-foreground"
            }`}>
            {{ all: "Tümü", completed: "✅ Ödendi", pending: "⏳ Bekliyor", failed: "❌ Başarısız" }[f]}
          </button>
        ))}
      </div>

      {error && (
        <div className="mx-5 mt-4 p-4 bg-red-50 border border-red-200 rounded-2xl text-sm text-red-700">{error}</div>
      )}

      {loading && (
        <div className="mx-5 mt-5 space-y-3">
          {[1,2,3].map(i => <div key={i} className="bg-background rounded-2xl h-20 animate-pulse border" />)}
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <div className="flex flex-col items-center py-16 text-center px-5">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
            <Receipt className="w-8 h-8 text-muted-foreground" />
          </div>
          <p className="font-bold">Henüz ödeme yok</p>
          <p className="text-sm text-muted-foreground mt-1">Ödeme yaptığınızda burada görünecek.</p>
          <Link href="/premium"
            className="mt-4 px-6 py-3 rounded-xl font-bold text-sm text-white"
            style={{ background: "linear-gradient(135deg,#1B3A7A,#2563EB)" }}>
            Premium'a Geç
          </Link>
        </div>
      )}

      {/* Grouped list */}
      <div className="mx-5 mt-4 space-y-6">
        {groups.map(([month, items]) => (
          <div key={month}>
            <p className="text-xs font-extrabold text-muted-foreground uppercase tracking-widest mb-2">{month}</p>
            <div className="space-y-2">
              {items.map(p => (
                <div key={p.id} className="bg-background rounded-2xl p-4 border shadow-sm">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm line-clamp-1">
                        {p.metadata?.label ?? TYPE_LABELS[p.type] ?? p.type}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">{formatDate(p.createdAt)}</p>
                    </div>
                    <p className="font-extrabold text-sm text-primary shrink-0">€{p.amount.toFixed(2)}</p>
                  </div>
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={p.status} />
                      <span className="text-[11px] text-muted-foreground">{PROVIDER_LABELS[p.provider] ?? p.provider}</span>
                    </div>
                    {p.status === "completed" && (
                      <a
                        href={`${import.meta.env.BASE_URL?.replace(/\/$/, "") || ""}/api/payments/invoice/${p.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-xs font-bold text-primary hover:underline"
                      >
                        <ExternalLink className="w-3 h-3" /> Fatura
                      </a>
                    )}
                  </div>
                  {p.invoiceNumber && (
                    <p className="text-[10px] text-muted-foreground mt-1.5 font-mono">{p.invoiceNumber}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
