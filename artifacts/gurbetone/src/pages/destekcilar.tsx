import React, { useEffect, useState } from "react";
import { Link } from "wouter";
import { ChevronLeft, Heart, Star, Repeat, Zap, Users } from "lucide-react";

interface Supporter {
  id: number;
  displayName: string | null;
  amount: number;
  type: string;
  message: string | null;
  createdAt: string;
}

const TIER_COLORS: Record<string, string> = {
  gold:   "from-amber-400 to-yellow-500",
  silver: "from-slate-400 to-slate-500",
  bronze: "from-orange-400 to-amber-600",
  blue:   "from-blue-500 to-indigo-600",
};

function getTier(amount: number) {
  if (amount >= 50) return { label: "Altın", color: TIER_COLORS.gold,   icon: "🥇" };
  if (amount >= 25) return { label: "Gümüş", color: TIER_COLORS.silver, icon: "🥈" };
  if (amount >= 10) return { label: "Bronz", color: TIER_COLORS.bronze, icon: "🥉" };
  return               { label: "Destekçi", color: TIER_COLORS.blue,  icon: "💙" };
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "Bugün";
  if (days === 1) return "Dün";
  if (days < 30)  return `${days} gün önce`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} ay önce`;
  return `${Math.floor(months / 12)} yıl önce`;
}

export default function DestekcilarPage() {
  const [supporters, setSupporters] = useState<Supporter[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, count: 0, monthly: 0 });

  useEffect(() => {
    const base = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";
    Promise.all([
      fetch(`${base}/api/support/supporters`).then(r => r.json()),
      fetch(`${base}/api/support/stats`).then(r => r.json()),
    ]).then(([sups, st]) => {
      setSupporters(Array.isArray(sups) ? sups : []);
      setStats({
        total:   st.totalRevenue ?? 0,
        count:   st.totalCount   ?? 0,
        monthly: st.recurringDonors ?? 0,
      });
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex flex-col w-full min-h-screen bg-muted/20 pb-8">
      {/* Header */}
      <div className="bg-background pt-4 pb-4 px-5 border-b sticky top-0 z-10 flex items-center gap-3">
        <Link href="/destek" className="p-2 -ml-2 bg-muted rounded-full text-foreground hover:bg-muted/80 transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-xl font-extrabold flex items-center gap-2">
          <Users className="w-5 h-5 text-primary" />
          Destekçilerimiz
        </h1>
      </div>

      {/* Stats */}
      <div className="mx-5 mt-5 grid grid-cols-3 gap-3">
        {[
          { label: "Toplam Destek", value: `€${stats.total.toFixed(0)}`, icon: Heart, color: "text-rose-500" },
          { label: "Destekçi",      value: String(stats.count),          icon: Users,  color: "text-blue-500" },
          { label: "Aylık Destek",  value: String(stats.monthly),        icon: Repeat, color: "text-green-500" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-background rounded-2xl p-3.5 flex flex-col items-center gap-1 shadow-sm border">
            <Icon className={`w-5 h-5 ${color}`} />
            <p className="text-xl font-extrabold">{value}</p>
            <p className="text-[10px] text-muted-foreground font-medium text-center leading-tight">{label}</p>
          </div>
        ))}
      </div>

      {/* Hero Teşekkür */}
      <div className="mx-5 mt-4 rounded-3xl p-5 text-white relative overflow-hidden"
        style={{ background: "linear-gradient(135deg,#0A1628,#1B3A7A)" }}>
        <div className="absolute inset-0 opacity-5"
          style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "20px 20px" }} />
        <div className="relative flex items-center gap-4">
          <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center shrink-0">
            <Heart className="w-6 h-6 text-rose-400 fill-rose-400" />
          </div>
          <div>
            <p className="font-extrabold text-white">Herkese teşekkürler! ❤️</p>
            <p className="text-white/60 text-xs mt-0.5">
              Siz olmasaydınız GurbetOne olmazdı. Her katkı çok değerli.
            </p>
          </div>
        </div>
      </div>

      {/* Liste */}
      <div className="mx-5 mt-5">
        <h2 className="font-bold text-sm text-foreground/60 mb-3">
          {loading ? "Yükleniyor…" : supporters.length === 0 ? "Henüz destekçi yok" : `${supporters.length} Destekçi`}
        </h2>

        {loading && (
          <div className="space-y-3">
            {[1,2,3].map(i => (
              <div key={i} className="bg-background rounded-2xl p-4 h-20 animate-pulse" />
            ))}
          </div>
        )}

        {!loading && supporters.length === 0 && (
          <div className="flex flex-col items-center py-12 text-center">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
              <Heart className="w-8 h-8 text-muted-foreground" />
            </div>
            <p className="font-bold text-foreground">İlk destekçi sen ol!</p>
            <p className="text-sm text-muted-foreground mt-1">GurbetOne'ı destekleyenlerin listesi burada görünecek.</p>
            <Link href="/destek"
              className="mt-4 px-6 py-3 rounded-xl font-bold text-sm text-white"
              style={{ background: "linear-gradient(135deg,#1B3A7A,#2563EB)" }}>
              Destek Ol
            </Link>
          </div>
        )}

        <div className="space-y-3">
          {supporters.map((s, idx) => {
            const tier = getTier(s.amount);
            const initials = s.displayName
              ? s.displayName.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase()
              : "?";
            return (
              <div key={s.id} className="bg-background rounded-2xl p-4 border shadow-sm flex items-start gap-3">
                {/* Sıra & Avatar */}
                <div className="relative shrink-0">
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${tier.color} flex items-center justify-center text-white font-extrabold text-sm shadow-md`}>
                    {initials}
                  </div>
                  {idx < 3 && (
                    <div className="absolute -top-1 -right-1 text-sm">{["🥇","🥈","🥉"][idx]}</div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-extrabold text-sm line-clamp-1">
                      {s.displayName || "Anonim Destekçi"}
                    </p>
                    <span className="text-sm font-extrabold text-primary shrink-0">€{s.amount}</span>
                  </div>

                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full text-white bg-gradient-to-r ${tier.color}`}>
                      {tier.icon} {tier.label}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                      s.type === "monthly" ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"
                    }`}>
                      {s.type === "monthly" ? <><Repeat className="w-2.5 h-2.5" /> Aylık</> : <><Zap className="w-2.5 h-2.5" /> Tek Seferlik</>}
                    </span>
                    <span className="text-[10px] text-muted-foreground">{timeAgo(s.createdAt)}</span>
                  </div>

                  {s.message && (
                    <p className="text-xs text-muted-foreground mt-2 italic line-clamp-2">
                      "{s.message}"
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* CTA */}
      <div className="mx-5 mt-6">
        <Link href="/destek"
          className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl font-extrabold text-sm text-white shadow-lg"
          style={{ background: "linear-gradient(135deg,#1B3A7A,#2563EB)" }}>
          <Heart className="w-5 h-5 fill-white" />
          Sen de Destek Ol
        </Link>
      </div>
    </div>
  );
}
