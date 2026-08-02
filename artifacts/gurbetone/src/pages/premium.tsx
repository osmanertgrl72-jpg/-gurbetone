import React, { useState } from "react";
import { Link } from "wouter";
import {
  ChevronLeft, ChevronDown, CheckCircle, Star, Zap, Building2, Crown, TrendingUp,
  Users, Euro, Loader2, CreditCard, Globe, Lock
} from "lucide-react";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";

// ── Fiyatlandırma ─────────────────────────────────────────────────────────────
const TIERS = [
  {
    id: "free", name: "Ücretsiz", price: 0, period: "", desc: "Temel özellikler",
    color: "bg-muted", btnColor: "bg-muted text-foreground border", icon: <Users className="w-5 h-5"/>,
    features: ["Maaş & Vergi hesaplama","İşletme arama","Sıla Yolu rehberi","Günde 3 hesaplama","Temel ilanlar"],
    notIncluded: ["AI maaş analizi","PDF rapor","Öncelikli destek","Reklamsız"],
  },
  {
    id: "premium", name: "Premium", price: 4.99, period: "/ay", desc: "Almanya'da tam destek",
    color: "bg-primary", btnColor: "bg-secondary text-secondary-foreground", icon: <Crown className="w-5 h-5"/>, popular: true,
    features: ["Sınırsız maaş hesaplama","AI bordro analizi","PDF & Excel dışa aktarma","Maaş geçmişi kaydı","Reklamsız deneyim","Vergi tasarrufu önerileri","Öncelikli müşteri desteği","Tüm rehberler & Bilgi Merkezi"],
    notIncluded: [],
  },
  {
    id: "business", name: "İşletme", price: 29.99, period: "/ay", desc: "İşletmenizi öne çıkarın",
    color: "bg-amber-500", btnColor: "bg-amber-500 text-white", icon: <Building2 className="w-5 h-5"/>,
    features: ["Öne çıkan işletme profili","Arama sonuçlarında üst sıra","Telefon & WhatsApp butonu","Aylık istatistik raporu","Müşteri yorumlarına cevap","500'e kadar fotoğraf yükleme","Özel promosyon bannerı","Tüm Premium özellikler"],
    notIncluded: [],
  },
];

const LISTING_PACKAGES = [
  { id: "free",     name: "Standart",   price: 0,     duration: "30 gün", features: ["Temel görünüm","Standart sıralama"],                                              badge: "" },
  { id: "featured", name: "Öne Çıkan", price: 9.99,  duration: "30 gün", features: ["Altın rozet","Üst sırada görünüm","2× daha fazla görüntülenme"],                  badge: "Popüler" },
  { id: "showcase", name: "Vitrin",    price: 19.99, duration: "30 gün", features: ["Ana sayfada yer","Özel promosyon alanı","E-posta bildirim","5× görüntülenme"], badge: "En İyi Değer" },
];

const AD_PACKAGES = [
  { id: "ad_starter", name: "Başlangıç", price: 29.99, imp: "10.000",  features: ["Kategori sayfası","7 gün"],       color: "bg-muted" },
  { id: "ad_growth",  name: "Büyüme",   price: 79.99, imp: "50.000",  features: ["Tüm sayfalar","30 gün"],          color: "bg-blue-50 border-blue-200" },
  { id: "ad_premium", name: "Premium",  price:149.99, imp: "150.000", features: ["Ana sayfa + push","60 gün"],      color: "bg-amber-50 border-amber-200" },
];

const REVENUE_SCENARIOS = [
  { users: 100,  premium: 20,  biz: 5,  monthly: (20*4.99 + 5*29.99).toFixed(0) },
  { users: 500,  premium: 75,  biz: 20, monthly: (75*4.99 + 20*29.99).toFixed(0) },
  { users: 2000, premium: 300, biz: 80, monthly: (300*4.99 + 80*29.99).toFixed(0) },
];

// ─────────────────────────────────────────────────────────────────────────────

type Provider = "stripe" | "whop" | "iyzico" | "paytr";

async function startCheckout(type: string, provider: Provider, billingPeriod: "monthly"|"yearly", email?: string) {
  const resp = await fetch(`${BASE}/api/payments/checkout`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      type: `${type}_${billingPeriod}`,
      provider,
      email,
      successUrl: `${window.location.origin}${BASE}/odeme/basarili`,
      cancelUrl:  `${window.location.origin}${BASE}/premium?cancelled=1`,
    }),
  });
  const data = await resp.json() as { checkoutUrl?: string; iframeUrl?: string; error?: string; message?: string };
  if (data.checkoutUrl) { window.location.href = data.checkoutUrl; return; }
  if (data.iframeUrl)   { window.location.href = data.iframeUrl;   return; }
  throw new Error(data.error ?? data.message ?? "Ödeme sayfası oluşturulamadı");
}

export default function PremiumPage() {
  const [selectedTier, setSelectedTier] = useState("premium");
  const [billingAnnual, setBillingAnnual] = useState(false);
  const [provider, setProvider] = useState<Provider>("stripe");
  const [loading, setLoading]   = useState<string | null>(null);
  const [showProvider, setShowProvider] = useState(false);

  const billingPeriod: "monthly"|"yearly" = billingAnnual ? "yearly" : "monthly";
  const annualDiscount = 0.2;

  async function handleCheckout(tierId: string) {
    if (tierId === "free") return;
    setLoading(tierId);
    try {
      await startCheckout(tierId, provider, billingPeriod);
    } catch (e: any) {
      alert(e.message);
    } finally {
      setLoading(null);
    }
  }

  async function handleListingCheckout(pkgId: string) {
    if (pkgId === "free") return;
    const typeMap: Record<string, string> = { featured: "listing_featured", showcase: "listing_showcase" };
    const type = typeMap[pkgId];
    if (!type) return;
    setLoading(`listing_${pkgId}`);
    try {
      await startCheckout(type.replace("_featured","").replace("_showcase",""), provider, billingPeriod);
    } catch (e: any) {
      alert(e.message);
    } finally {
      setLoading(null);
    }
  }

  async function handleAdCheckout(pkgId: string) {
    setLoading(pkgId);
    try {
      const resp = await fetch(`${BASE}/api/payments/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: pkgId, provider, successUrl: `${window.location.origin}${BASE}/odeme/basarili`, cancelUrl: `${window.location.origin}${BASE}/premium` }),
      });
      const data = await resp.json() as any;
      if (data.checkoutUrl) window.location.href = data.checkoutUrl;
      else if (data.iframeUrl) window.location.href = data.iframeUrl;
      else alert(data.error ?? data.message ?? "Hata");
    } catch (e: any) {
      alert(e.message);
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="flex flex-col w-full min-h-screen bg-background pb-28">
      {/* Header */}
      <div className="relative overflow-hidden" style={{background:"linear-gradient(135deg,#0A1628 0%,#1B3A7A 60%,#243D73 100%)"}}>
        <div className="absolute inset-0 opacity-10" style={{backgroundImage:"radial-gradient(circle at 1px 1px, white 1px, transparent 0)",backgroundSize:"28px 28px"}}/>
        <div className="relative px-4 pt-4 pb-6">
          <div className="flex items-center gap-3 mb-5">
            <Link href="/" className="p-2 -ml-1 bg-white/20 rounded-full hover:bg-white/30 transition-colors">
              <ChevronLeft className="w-5 h-5 text-white"/>
            </Link>
            <div>
              <p className="text-secondary text-[11px] font-extrabold tracking-widest uppercase">GurbetOne</p>
              <h1 className="text-xl font-extrabold text-white">Planlar & Fiyatlar</h1>
            </div>
            <Star className="w-5 h-5 text-secondary fill-secondary ml-auto"/>
          </div>
          <p className="text-white/70 text-sm leading-relaxed">
            Almanya'daki Türk diasporası için en kapsamlı platform.
          </p>
        </div>
        <div className="h-1" style={{background:"linear-gradient(90deg,#F0B429,#FBBF24,#F0B429)"}}/>
      </div>

      <div className="px-4 py-5 space-y-6">

        {/* Billing toggle */}
        <div className="flex items-center justify-center gap-3">
          <span className={`text-sm font-bold ${!billingAnnual?"text-foreground":"text-muted-foreground"}`}>Aylık</span>
          <button onClick={() => setBillingAnnual(!billingAnnual)}
            className={`w-12 h-6 rounded-full transition-colors relative ${billingAnnual?"bg-primary":"bg-muted"}`}>
            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${billingAnnual?"left-7":"left-1"}`}/>
          </button>
          <span className={`text-sm font-bold ${billingAnnual?"text-foreground":"text-muted-foreground"}`}>
            Yıllık <span className="text-emerald-600 text-xs font-extrabold">%20 indirim</span>
          </span>
        </div>

        {/* Ödeme Yöntemi Seçici */}
        <div>
          <button onClick={() => setShowProvider(!showProvider)}
            className="w-full flex items-center justify-between p-3.5 bg-muted rounded-2xl text-sm font-bold">
            <div className="flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-primary"/>
              <span>Ödeme Yöntemi:</span>
              <span className="text-primary">{{ stripe:"Stripe (Kart/Apple Pay)", whop:"Whop", iyzico:"iyzico (Türkiye)", paytr:"PayTR (Türkiye)" }[provider]}</span>
            </div>
            <ChevronDown className={`w-4 h-4 transition-transform ${showProvider?"rotate-180":""}`}/>
          </button>
          {showProvider && (
            <div className="mt-2 bg-background border rounded-2xl overflow-hidden shadow-sm divide-y">
              {([
                { id:"stripe",  label:"Stripe",           sub:"Visa, Mastercard, Apple Pay, Google Pay", flag:"🌍" },
                { id:"whop",    label:"Whop",              sub:"Abonelik yönetimi",                       flag:"🔗" },
                { id:"iyzico",  label:"iyzico",            sub:"Türk bankası kartları",                   flag:"🇹🇷" },
                { id:"paytr",   label:"PayTR",             sub:"Türkiye sanal POS",                       flag:"🇹🇷" },
              ] as const).map(p => (
                <button key={p.id} onClick={() => { setProvider(p.id); setShowProvider(false); }}
                  className={`w-full flex items-center gap-3 px-4 py-3.5 text-left transition-colors ${provider===p.id?"bg-primary/5":""}`}>
                  <span className="text-xl">{p.flag}</span>
                  <div className="flex-1">
                    <p className="font-bold text-sm">{p.label}</p>
                    <p className="text-xs text-muted-foreground">{p.sub}</p>
                  </div>
                  {provider===p.id && <CheckCircle className="w-4 h-4 text-primary shrink-0"/>}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Pricing tiers */}
        <div className="space-y-3">
          {TIERS.map(tier => {
            const isSelected = selectedTier === tier.id;
            const monthlyPrice = tier.price;
            const displayPrice = tier.id === "free" ? "€0"
              : billingAnnual
                ? `€${(monthlyPrice * 0.8 * 12).toFixed(0)}/yıl`
                : `€${monthlyPrice.toFixed(2)}/ay`;

            return (
              <div key={tier.id} onClick={() => setSelectedTier(tier.id)}
                className={`rounded-2xl border-2 shadow-sm cursor-pointer transition-all ${isSelected?"border-primary shadow-md":"border-border"}`}>
                {tier.popular && (
                  <div className="bg-secondary text-secondary-foreground text-[11px] font-extrabold text-center py-1 rounded-t-xl tracking-wider">
                    ⭐ EN POPÜLER
                  </div>
                )}
                <div className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-extrabold text-base">{tier.name}</p>
                      <p className="text-muted-foreground text-xs">{tier.desc}</p>
                    </div>
                    <p className="text-2xl font-extrabold text-primary">{displayPrice}</p>
                  </div>
                  <div className="space-y-1.5">
                    {tier.features.map((f, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0"/>
                        <span>{f}</span>
                      </div>
                    ))}
                    {tier.notIncluded?.map((f, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                        <div className="w-3.5 h-3.5 rounded-full border-2 border-muted shrink-0"/>
                        <span className="line-through">{f}</span>
                      </div>
                    ))}
                  </div>
                </div>
                {tier.id !== "free" && (
                  <div className="px-4 pb-4">
                    <button onClick={e => { e.stopPropagation(); handleCheckout(tier.id); }}
                      disabled={!!loading}
                      className={`w-full py-3 rounded-xl font-extrabold text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-60 ${isSelected?"bg-primary text-primary-foreground shadow-md":"bg-muted text-foreground"}`}>
                      {loading === tier.id && <Loader2 className="w-4 h-4 animate-spin"/>}
                      {tier.id === "premium" ? "Premium'a Başla →" : "İşletme Planını Al →"}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Güvenli ödeme notu */}
        <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <Lock className="w-3 h-3"/>
          <span>256-bit SSL · Güvenli ödeme · İstediğiniz zaman iptal</span>
        </div>

        {/* İlan Paketleri */}
        <div>
          <p className="text-base font-extrabold mb-1">📢 İlan Paketleri</p>
          <p className="text-xs text-muted-foreground mb-3">İşletmenizi veya ilanınızı öne çıkarın</p>
          <div className="space-y-2">
            {LISTING_PACKAGES.map((p, i) => (
              <div key={i} className={`border rounded-2xl p-4 relative ${p.name==="Öne Çıkan"?"bg-amber-50 border-amber-200":p.name==="Vitrin"?"bg-primary/5 border-primary/20":"bg-muted"}`}>
                {p.badge && (
                  <span className="absolute top-3 right-3 text-[10px] font-extrabold bg-secondary text-secondary-foreground px-2 py-0.5 rounded-full">{p.badge}</span>
                )}
                <div className="flex items-start gap-3">
                  <div>
                    <p className="font-extrabold text-sm">{p.name}</p>
                    <p className="text-primary font-extrabold text-lg">{p.price === 0 ? "Ücretsiz" : `€${p.price}`}</p>
                    <p className="text-[11px] text-muted-foreground">{p.duration}</p>
                  </div>
                </div>
                <div className="space-y-1 mt-2">
                  {p.features.map((f, j) => (
                    <div key={j} className="flex items-center gap-2 text-xs">
                      <CheckCircle className="w-3 h-3 text-emerald-500 shrink-0"/>
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
                {p.price > 0 && (
                  <button onClick={() => handleListingCheckout(p.id)}
                    disabled={!!loading}
                    className="mt-3 w-full py-2 rounded-xl text-xs font-extrabold bg-primary text-primary-foreground flex items-center justify-center gap-2 disabled:opacity-60">
                    {loading === `listing_${p.id}` && <Loader2 className="w-3 h-3 animate-spin"/>}
                    Paketi Seç
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Reklam Paketleri */}
        <div>
          <p className="text-base font-extrabold mb-1">🎯 Reklam Paketleri</p>
          <p className="text-xs text-muted-foreground mb-3">Hedef kitlenize ulaşın</p>
          <div className="space-y-2">
            {AD_PACKAGES.map(p => (
              <div key={p.id} className={`border rounded-2xl p-4 ${p.color} relative`}>
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="font-extrabold text-sm">{p.name}</p>
                    <p className="text-primary font-extrabold text-lg">€{p.price}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold">{p.imp}</p>
                    <p className="text-[10px] text-muted-foreground">görüntülenme</p>
                  </div>
                </div>
                {p.features.map((f, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs">
                    <CheckCircle className="w-3 h-3 text-emerald-500 shrink-0"/>
                    <span>{f}</span>
                  </div>
                ))}
                <button onClick={() => handleAdCheckout(p.id)}
                  disabled={!!loading}
                  className="mt-3 w-full py-2 rounded-xl text-xs font-extrabold bg-primary text-primary-foreground flex items-center justify-center gap-2 disabled:opacity-60">
                  {loading === p.id && <Loader2 className="w-3 h-3 animate-spin"/>}
                  Paketi Al
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Gelir Potansiyeli */}
        <div className="rounded-2xl overflow-hidden shadow-md" style={{background:"linear-gradient(135deg,#0A1628,#1B3A7A)"}}>
          <div className="p-5">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="w-5 h-5 text-secondary"/>
              <p className="font-extrabold text-white">Gelir Potansiyeli</p>
            </div>
            <p className="text-white/60 text-xs mb-4">Kullanıcı büyümesine göre tahmini aylık gelir</p>
            <div className="space-y-3">
              {REVENUE_SCENARIOS.map((s, i) => (
                <div key={i} className="bg-white/10 rounded-xl p-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Users className="w-3.5 h-3.5 text-white/70"/>
                      <span className="text-white/80 text-xs font-bold">{s.users.toLocaleString()} kullanıcı</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Euro className="w-3.5 h-3.5 text-secondary"/>
                      <span className="text-secondary font-extrabold">€{parseInt(s.monthly).toLocaleString()}/ay</span>
                    </div>
                  </div>
                  <div className="flex gap-2 text-[10px] text-white/60">
                    <span>💎 {s.premium} premium</span><span>·</span><span>🏢 {s.biz} işletme</span>
                  </div>
                  <div className="mt-2 bg-white/10 rounded-full h-1.5">
                    <div className="bg-secondary h-full rounded-full" style={{width:`${(i+1)*33}%`}}/>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="h-1" style={{background:"linear-gradient(90deg,#F0B429,#FBBF24,#F0B429)"}}/>
        </div>

        {/* CTA */}
        <Link href="/destek"
          className="flex items-center gap-3 p-4 rounded-2xl shadow-sm border hover:shadow-md transition-shadow">
          <span className="text-2xl">❤️</span>
          <div>
            <p className="font-extrabold text-sm">Projeye Gönüllü Destek Ol</p>
            <p className="text-xs text-muted-foreground">Tek seferlik veya aylık €5'den başlar</p>
          </div>
        </Link>

      </div>
    </div>
  );
}
