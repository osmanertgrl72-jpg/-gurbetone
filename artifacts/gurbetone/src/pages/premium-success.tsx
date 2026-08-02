import React, { useEffect, useState } from "react";
import { Link, useSearch } from "wouter";
import { CheckCircle, Star, ArrowRight, Crown } from "lucide-react";

export default function PremiumSuccessPage() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const tier = params.get("tier") ?? "premium";
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const isBusinessTier = tier === "business";

  return (
    <div className="flex flex-col w-full min-h-screen bg-background items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm space-y-6 text-center">
        {/* Success animation */}
        <div className="w-24 h-24 rounded-full mx-auto flex items-center justify-center shadow-xl"
          style={{background:"linear-gradient(135deg,#F0B429,#FBBF24)"}}>
          <CheckCircle className="w-12 h-12 text-amber-900"/>
        </div>

        <div>
          <h1 className="text-2xl font-extrabold mb-2">
            {isBusinessTier ? "İşletme Planı Aktif! 🏢" : "Premium Aktif! 👑"}
          </h1>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Ödemeniz onaylandı. Tüm{" "}
            <strong>{isBusinessTier ? "İşletme" : "Premium"}</strong> özellikler
            hesabınızda aktif.
          </p>
        </div>

        {/* Features unlocked */}
        <div className="bg-card border rounded-2xl p-4 text-left space-y-2.5">
          <p className="text-xs font-extrabold text-muted-foreground uppercase tracking-wider mb-3">
            Aktif Özellikler
          </p>
          {(isBusinessTier ? [
            "⭐ Öne çıkan işletme profili",
            "🔝 Arama sonuçlarında üst sıra",
            "📊 Aylık istatistik raporu",
            "📱 Telefon & WhatsApp butonu",
            "🤖 AI bordro analizi",
            "📄 PDF & Excel dışa aktarma",
            "🚫 Reklamsız deneyim",
          ] : [
            "♾️ Sınırsız maaş hesaplama",
            "🤖 AI bordro analizi",
            "📄 PDF & Excel dışa aktarma",
            "💾 Maaş geçmişi kaydı",
            "🚫 Reklamsız deneyim",
            "💡 Vergi tasarrufu önerileri",
            "🎯 Öncelikli müşteri desteği",
          ]).map((f, i) => (
            <div key={i} className="flex items-center gap-2 text-sm">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0"/>
              <span>{f}</span>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <Link href="/maas"
            className="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl font-extrabold text-sm shadow-md"
            style={{background:"linear-gradient(135deg,#F0B429,#FBBF24)",color:"#713f12"}}>
            <Crown className="w-4 h-4"/>
            Maaş & Vergi Merkezine Git
          </Link>
          <Link href="/"
            className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl font-bold text-sm bg-muted text-foreground">
            <ArrowRight className="w-4 h-4"/>
            Ana Sayfaya Dön
          </Link>
        </div>

        <p className="text-xs text-muted-foreground">
          Aboneliğinizi <strong>Whop.com</strong> üzerinden yönetebilirsiniz.
        </p>
      </div>
    </div>
  );
}
