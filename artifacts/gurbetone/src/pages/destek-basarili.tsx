import React, { useEffect, useState } from "react";
import { Link, useSearch } from "wouter";
import { Heart, CheckCircle, Star, Share2, Users } from "lucide-react";

interface DonationInfo {
  id: number;
  amount: number;
  currency: string;
  type: string;
  status: string;
  displayName: string | null;
}

export default function DestekBasariliPage() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const donationId = params.get("donationId");
  const isMock     = params.get("mock") === "1";

  const [donation, setDonation] = useState<DonationInfo | null>(null);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    if (!donationId) { setLoading(false); return; }
    const base = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";
    fetch(`${base}/api/support/verify/${donationId}`)
      .then(r => r.json())
      .then(d => setDonation(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [donationId]);

  const name   = donation?.displayName || "Destekçimiz";
  const amount = donation?.amount ?? 0;
  const type   = donation?.type === "monthly" ? "aylık" : "tek seferlik";

  function handleShare() {
    const text = `GurbetOne'a destek oldum! Almanya'daki Türklerin platformunu birlikte büyütelim 🇩🇪❤️ https://gurbetone.replit.app/destek`;
    if (navigator.share) {
      navigator.share({ title: "GurbetOne Desteği", text, url: "https://gurbetone.replit.app/destek" }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text).then(() => alert("Paylaşım metni kopyalandı!")).catch(() => {});
    }
  }

  return (
    <div className="flex flex-col w-full min-h-screen items-center justify-center px-5 py-12 bg-gradient-to-b from-blue-50 to-background">

      {/* Büyük Teşekkür Kartı */}
      <div className="w-full max-w-sm text-center">

        {/* Animasyonlu İkon */}
        <div className="relative mx-auto w-24 h-24 mb-6">
          <div className="absolute inset-0 bg-rose-100 rounded-full animate-ping opacity-30" />
          <div className="relative w-24 h-24 bg-gradient-to-br from-rose-400 to-rose-600 rounded-full flex items-center justify-center shadow-xl">
            <Heart className="w-11 h-11 text-white fill-white" />
          </div>
          <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center shadow-md">
            <CheckCircle className="w-5 h-5 text-white" />
          </div>
        </div>

        <h1 className="text-3xl font-extrabold mb-2">Teşekkürler! 🎉</h1>
        {!loading && (
          <p className="text-muted-foreground text-base font-medium mb-1">
            <span className="font-extrabold text-foreground">{name}</span>,
          </p>
        )}

        {isMock && (
          <div className="mb-4 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2 font-medium">
            Geliştirici modu: Gerçek ödeme işlenmedi. Stripe anahtarını ekledikten sonra canlı ödemeler aktif olur.
          </div>
        )}

        {!loading && amount > 0 && (
          <div className="my-5 p-5 bg-white rounded-3xl shadow-md border">
            <p className="text-muted-foreground text-sm mb-1">Destek tutarın</p>
            <p className="text-4xl font-extrabold text-primary">€{amount}</p>
            <p className="text-sm text-muted-foreground font-medium mt-1">{type} destek</p>
          </div>
        )}

        <p className="text-muted-foreground text-sm leading-relaxed mb-6">
          Desteğin GurbetOne'un büyümesine katkı sağlıyor. Her €, Almanya'daki Türklere daha iyi hizmet sunmamızı sağlıyor.
        </p>

        {/* Sosyal Paylaşım */}
        <button
          onClick={handleShare}
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl border-2 border-primary text-primary font-bold text-sm mb-3 hover:bg-primary/5 transition-colors active:scale-95"
        >
          <Share2 className="w-4 h-4" />
          Arkadaşlarınla Paylaş
        </button>

        <Link href="/destekcilar"
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-muted text-foreground font-bold text-sm mb-3 hover:bg-muted/70 transition-colors active:scale-95">
          <Users className="w-4 h-4" />
          Destekçileri Gör
        </Link>

        <Link href="/"
          className="w-full flex items-center justify-center py-3.5 rounded-2xl font-extrabold text-sm text-white transition-all active:scale-95"
          style={{ background: "linear-gradient(135deg,#1B3A7A,#2563EB)" }}>
          Ana Sayfaya Dön
        </Link>

        {/* Küçük rozet */}
        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
          <span>GurbetOne Destekçisi oldun</span>
          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
        </div>
      </div>
    </div>
  );
}
