import React, { useState } from "react";
import { Link } from "wouter";
import { ChevronLeft, CheckCircle, Star, Zap, Building2, Crown, TrendingUp, Users, Euro, Loader2 } from "lucide-react";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";

// ── Pricing Tiers ─────────────────────────────────────────────────────────────
const TIERS = [
  {
    id:"free",
    name:"Ücretsiz",
    price:"€0",
    period:"",
    desc:"Temel özellikler",
    color:"bg-muted",
    btnColor:"bg-muted text-foreground border",
    icon:<Users className="w-5 h-5"/>,
    features:[
      "Maaş & Vergi hesaplama",
      "İşletme arama",
      "Sıla Yolu rehberi",
      "Günde 3 hesaplama",
      "Temel ilanlar",
    ],
    notIncluded:["AI maaş analizi","PDF rapor","Öncelikli destek","Reklamsız"],
  },
  {
    id:"premium",
    name:"Premium",
    price:"€4,99",
    period:"/ay",
    desc:"Almanya'da tam destek",
    color:"bg-primary",
    btnColor:"bg-secondary text-secondary-foreground",
    icon:<Crown className="w-5 h-5"/>,
    popular:true,
    features:[
      "Sınırsız maaş hesaplama",
      "AI bordro analizi",
      "PDF & Excel dışa aktarma",
      "Maaş geçmişi kaydı",
      "Reklamsız deneyim",
      "Vergi tasarrufu önerileri",
      "Öncelikli müşteri desteği",
      "Tüm rehberler & Bilgi Merkezi",
    ],
    notIncluded:[],
  },
  {
    id:"business",
    name:"İşletme",
    price:"€29,99",
    period:"/ay",
    desc:"İşletmenizi öne çıkarın",
    color:"bg-amber-500",
    btnColor:"bg-amber-500 text-white",
    icon:<Building2 className="w-5 h-5"/>,
    features:[
      "Öne çıkan işletme profili",
      "Arama sonuçlarında üst sıra",
      "Telefon & WhatsApp butonu",
      "Aylık istatistik raporu",
      "Müşteri yorumlarına cevap",
      "500'e kadar fotoğraf yükleme",
      "Özel promosyon bannerı",
      "Tüm Premium özellikler",
    ],
    notIncluded:[],
  },
];

// ── Featured Listing Packages ─────────────────────────────────────────────────
const LISTING_PACKAGES = [
  {
    name:"Standart",
    price:"Ücretsiz",
    duration:"30 gün",
    features:["Temel görünüm","Standart sıralama"],
    color:"bg-muted",
    badge:"",
  },
  {
    name:"Öne Çıkan",
    price:"€9,99",
    duration:"30 gün",
    features:["İlan başına altın rozet","Üst sırada görünüm","2x daha fazla görüntülenme"],
    color:"bg-amber-50 border-amber-200",
    badge:"Popüler",
  },
  {
    name:"Vitrin",
    price:"€19,99",
    duration:"30 gün",
    features:["Ana sayfada yer","Özel promosyon alanı","E-posta bildirim","5x daha fazla görüntülenme"],
    color:"bg-primary/5 border-primary/20",
    badge:"En İyi Değer",
  },
];

// ── Revenue Stats ─────────────────────────────────────────────────────────────
const REVENUE_SCENARIOS = [
  { users:100,  premium:20,  biz:5,  monthly: (20*4.99 + 5*29.99).toFixed(0) },
  { users:500,  premium:75,  biz:20, monthly: (75*4.99 + 20*29.99).toFixed(0) },
  { users:2000, premium:300, biz:80, monthly: (300*4.99 + 80*29.99).toFixed(0) },
];

async function startCheckout(tier: string) {
  const res = await fetch(`${BASE}/api/whop/checkout`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tier }),
  });
  const data = await res.json() as { checkout_url?: string; error?: string };
  if (data.checkout_url) {
    window.location.href = data.checkout_url;
  } else {
    alert(data.error ?? "Ödeme sayfası oluşturulamadı. Lütfen tekrar deneyin.");
  }
}

export default function PremiumPage() {
  const [selectedTier, setSelectedTier] = useState("premium");
  const [billingAnnual, setBillingAnnual] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);

  async function handleCheckout(tier: string) {
    setLoading(tier);
    try { await startCheckout(tier); }
    finally { setLoading(null); }
  }

  const annualDiscount = 0.2; // 20% off annual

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
            Almanya'daki Türk diasporası için en kapsamlı platform. <strong className="text-white">Bugün başlayın, yarın fark yaratın.</strong>
          </p>
        </div>
        <div className="h-1" style={{background:"linear-gradient(90deg,#F0B429,#FBBF24,#F0B429)"}}/>
      </div>

      <div className="px-4 py-5 space-y-6">

        {/* Billing toggle */}
        <div className="flex items-center justify-center gap-3">
          <span className={`text-sm font-bold ${!billingAnnual?"text-foreground":"text-muted-foreground"}`}>Aylık</span>
          <button onClick={()=>setBillingAnnual(!billingAnnual)}
            className={`w-12 h-6 rounded-full transition-colors relative ${billingAnnual?"bg-primary":"bg-muted"}`}>
            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${billingAnnual?"left-7":"left-1"}`}/>
          </button>
          <span className={`text-sm font-bold ${billingAnnual?"text-foreground":"text-muted-foreground"}`}>
            Yıllık <span className="text-emerald-600 text-xs">%20 indirim</span>
          </span>
        </div>

        {/* Pricing tiers */}
        <div className="space-y-3">
          {TIERS.map(tier=>{
            const isSelected = selectedTier===tier.id;
            const price = tier.period && billingAnnual && tier.id !== "free"
              ? `€${(parseFloat(tier.price.replace("€","").replace(",","."))*0.8*12).toFixed(0)}/yıl`
              : `${tier.price}${tier.period}`;
            return (
              <div key={tier.id} onClick={()=>setSelectedTier(tier.id)}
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
                    <div className="text-right">
                      <p className="text-2xl font-extrabold text-primary">{price || "€0"}</p>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    {tier.features.map((f,i)=>(
                      <div key={i} className="flex items-center gap-2 text-xs">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0"/>
                        <span>{f}</span>
                      </div>
                    ))}
                    {tier.notIncluded?.map((f,i)=>(
                      <div key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                        <div className="w-3.5 h-3.5 rounded-full border-2 border-muted shrink-0"/>
                        <span className="line-through">{f}</span>
                      </div>
                    ))}
                  </div>
                </div>
                {tier.id !== "free" && (
                  <div className="px-4 pb-4">
                    <button
                      onClick={() => handleCheckout(tier.id)}
                      disabled={!!loading}
                      className={`w-full py-3 rounded-xl font-extrabold text-sm transition-all flex items-center justify-center gap-2 ${isSelected ? "bg-primary text-primary-foreground shadow-md" : "bg-muted text-foreground"} disabled:opacity-60`}>
                      {loading === tier.id && <Loader2 className="w-4 h-4 animate-spin"/>}
                      {tier.id === "premium" ? "Premium'a Başla →" : "İşletme Planını Al →"}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Featured listing packages */}
        <div>
          <p className="text-base font-extrabold mb-1">📢 İlan Paketleri</p>
          <p className="text-xs text-muted-foreground mb-3">İşletmenizi veya ilanınızı öne çıkarın</p>
          <div className="space-y-2">
            {LISTING_PACKAGES.map((p,i)=>(
              <div key={i} className={`border rounded-2xl p-4 ${p.color} relative`}>
                {p.badge && (
                  <span className="absolute top-3 right-3 text-[10px] font-extrabold bg-secondary text-secondary-foreground px-2 py-0.5 rounded-full">{p.badge}</span>
                )}
                <div className="flex items-start gap-3">
                  <div>
                    <p className="font-extrabold text-sm">{p.name}</p>
                    <p className="text-primary font-extrabold text-lg">{p.price}</p>
                    <p className="text-[11px] text-muted-foreground">{p.duration}</p>
                  </div>
                </div>
                <div className="space-y-1 mt-2">
                  {p.features.map((f,j)=>(
                    <div key={j} className="flex items-center gap-2 text-xs">
                      <CheckCircle className="w-3 h-3 text-emerald-500 shrink-0"/>
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
                {p.price !== "Ücretsiz" && (
                  <button className="mt-3 w-full py-2 rounded-xl text-xs font-extrabold bg-primary text-primary-foreground">
                    Paketi Seç
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Revenue potential calculator */}
        <div className="rounded-2xl overflow-hidden shadow-md" style={{background:"linear-gradient(135deg,#0A1628,#1B3A7A)"}}>
          <div className="p-5">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="w-5 h-5 text-secondary"/>
              <p className="font-extrabold text-white">Gelir Potansiyeli</p>
            </div>
            <p className="text-white/60 text-xs mb-4">Kullanıcı büyümesine göre tahmini aylık gelir</p>
            <div className="space-y-3">
              {REVENUE_SCENARIOS.map((s,i)=>(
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
                    <span>💎 {s.premium} premium</span>
                    <span>·</span>
                    <span>🏢 {s.biz} işletme</span>
                  </div>
                  <div className="mt-2 bg-white/10 rounded-full h-1.5">
                    <div className="bg-secondary h-full rounded-full transition-all" style={{width:`${Math.min(100,(i+1)*33)}%`}}/>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-white/40 text-[10px] mt-3">* Premium €4,99 + İşletme €29,99/ay bazında hesaplanmıştır</p>
          </div>
          <div className="h-1" style={{background:"linear-gradient(90deg,#F0B429,#FBBF24,#F0B429)"}}/>
        </div>

        {/* Para kazanma yolları */}
        <div>
          <p className="text-base font-extrabold mb-3 flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-500"/>
            Para Kazanma Kanalları
          </p>
          <div className="space-y-2">
            {[
              {channel:"Premium Abonelik",    monthly:"€4,99/kullanıcı/ay",  icon:"👑", desc:"Sınırsız hesaplama, AI analiz, reklamsız"},
              {channel:"İşletme Profili",     monthly:"€29,99/ay",           icon:"🏢", desc:"Öne çıkan liste, istatistikler, destek"},
              {channel:"Öne Çıkan İlan",      monthly:"€9,99-19,99/ilan",    icon:"⭐", desc:"Altın rozet, üst sıra, vitrin görünümü"},
              {channel:"Google AdSense",      monthly:"CPM bazlı",           icon:"📢", desc:"Ücretsiz kullanıcılara gösterilen reklamlar"},
              {channel:"Affiliate Geliri",    monthly:"€50-500/ay",          icon:"🔗", desc:"Sigorta, banka, hukuk yönlendirme geliri"},
            ].map((c,i)=>(
              <div key={i} className="bg-card border rounded-2xl p-3.5 flex items-center gap-3 shadow-sm">
                <span className="text-2xl shrink-0">{c.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm">{c.channel}</p>
                  <p className="text-[10px] text-muted-foreground">{c.desc}</p>
                </div>
                <span className="text-xs font-extrabold text-emerald-600 shrink-0 text-right">{c.monthly}</span>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="rounded-2xl p-5 text-center" style={{background:"linear-gradient(135deg,#F0B429,#FBBF24)"}}>
          <p className="text-xl font-extrabold text-amber-900 mb-1">Hemen Başlayın</p>
          <p className="text-amber-800 text-xs mb-4">100 kullanıcıda aylık ~€250 · 500'de ~€975 · 2.000'de ~€3.896</p>
          <Link href="/"
            className="block w-full py-3.5 rounded-xl font-extrabold text-sm shadow-lg bg-amber-900 text-amber-50 hover:bg-amber-800 transition-colors">
            Ana Sayfaya Dön →
          </Link>
        </div>
      </div>
    </div>
  );
}
