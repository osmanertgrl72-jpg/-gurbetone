import React, { useState, useEffect } from "react";
import { Link } from "wouter";
import { ChevronLeft, Wallet, ArrowUpRight, ArrowDownLeft, Plus, Receipt, CreditCard, TrendingUp } from "lucide-react";

const BASE  = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";
const MY_ID = 1;

interface WalletData { id: number; balance: number; currency: string; }
interface Transaction { id: number; type: string; amount: number; currency: string; description: string; status: string; createdAt: string; }

const TYPE_STYLE: Record<string, { icon: React.ElementType; color: string; bg: string; sign: string }> = {
  topup:   { icon: ArrowDownLeft,  color: "text-green-600",  bg: "bg-green-100",  sign: "+" },
  payment: { icon: ArrowUpRight,   color: "text-red-500",    bg: "bg-red-100",    sign: "-" },
  refund:  { icon: ArrowDownLeft,  color: "text-blue-600",   bg: "bg-blue-100",   sign: "+" },
  reward:  { icon: TrendingUp,     color: "text-amber-600",  bg: "bg-amber-100",  sign: "+" },
};

function formatDate(s: string) {
  return new Date(s).toLocaleDateString("tr-TR", { day:"2-digit", month:"short", year:"numeric" });
}
function groupByMonth(txs: Transaction[]) {
  const m: Record<string, Transaction[]> = {};
  for (const t of txs) {
    const k = new Date(t.createdAt).toLocaleDateString("tr-TR", { month:"long", year:"numeric" });
    if (!m[k]) m[k] = [];
    m[k].push(t);
  }
  return Object.entries(m);
}

export default function WalletPage() {
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [txs, setTxs]       = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`${BASE}/api/wallet?userId=${MY_ID}`).then(r => r.json()),
      fetch(`${BASE}/api/wallet/transactions?userId=${MY_ID}`).then(r => r.json()),
    ]).then(([w, t]) => {
      setWallet(w?.id ? w : null);
      setTxs(Array.isArray(t) ? t : []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const totalIn  = txs.filter(t => t.type !== "payment" && t.status === "completed").reduce((s,t) => s+t.amount, 0);
  const totalOut = txs.filter(t => t.type === "payment" && t.status === "completed").reduce((s,t) => s+t.amount, 0);
  const groups   = groupByMonth(txs);

  return (
    <div className="flex flex-col w-full min-h-screen bg-muted/20 pb-8">
      <div className="bg-background pt-4 pb-4 px-5 border-b sticky top-0 z-10 flex items-center gap-3">
        <Link href="/profil" className="p-2 -ml-2 bg-muted rounded-full hover:bg-muted/80 transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-xl font-extrabold">Cüzdanım</h1>
      </div>

      {/* Bakiye kartı */}
      <div className="mx-5 mt-5 rounded-3xl p-6 text-white relative overflow-hidden shadow-lg"
        style={{background:"linear-gradient(135deg,#0A1628,#1B3A7A)"}}>
        <div className="absolute inset-0 opacity-5"
          style={{backgroundImage:"radial-gradient(circle at 1px 1px,white 1px,transparent 0)",backgroundSize:"20px 20px"}}/>
        <div className="relative">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-9 h-9 bg-white/15 rounded-xl flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
            <span className="text-white/70 text-sm font-bold">GurbetOne Cüzdan</span>
          </div>
          <p className="text-white/60 text-sm mb-1">Bakiye</p>
          {loading ? (
            <div className="w-32 h-10 bg-white/10 animate-pulse rounded-xl" />
          ) : (
            <p className="text-4xl font-extrabold">
              {(wallet?.balance ?? 0).toFixed(2)} <span className="text-2xl text-secondary">€</span>
            </p>
          )}
          <div className="flex gap-6 mt-5 pt-5 border-t border-white/10">
            <div>
              <p className="text-white/50 text-[10px]">Toplam Gelen</p>
              <p className="text-green-400 font-extrabold text-sm">+€{totalIn.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-white/50 text-[10px]">Toplam Giden</p>
              <p className="text-red-400 font-extrabold text-sm">-€{totalOut.toFixed(2)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Hızlı aksiyonlar */}
      <div className="mx-5 mt-4 grid grid-cols-3 gap-3">
        {[
          { label:"Ödeme Geçmişi", icon: Receipt,     href:"/odeme-gecmisi",   color:"bg-blue-100 text-blue-700" },
          { label:"Premium'a Geç", icon: CreditCard,  href:"/premium",         color:"bg-amber-100 text-amber-700" },
          { label:"Destek Ol",     icon: TrendingUp,  href:"/destek",          color:"bg-rose-100 text-rose-700" },
        ].map(a => (
          <Link key={a.label} href={a.href}
            className="flex flex-col items-center gap-2 bg-background border rounded-2xl py-4 px-2 shadow-sm hover:shadow-md transition-shadow">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${a.color}`}>
              <a.icon className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-center leading-tight">{a.label}</span>
          </Link>
        ))}
      </div>

      {/* İşlem geçmişi */}
      <div className="mx-5 mt-5">
        <h2 className="text-xs font-extrabold text-muted-foreground uppercase tracking-widest mb-3">İşlem Geçmişi</h2>

        {loading ? (
          <div className="space-y-2">
            {[1,2,3].map(i => <div key={i} className="bg-background rounded-2xl h-16 animate-pulse border" />)}
          </div>
        ) : txs.length === 0 ? (
          <div className="bg-background border rounded-2xl p-8 text-center">
            <Wallet className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="font-bold text-sm">İşlem Yok</p>
            <p className="text-xs text-muted-foreground mt-1">Premium veya ilan ödemesi yapıldığında burada görünür.</p>
          </div>
        ) : (
          groups.map(([month, items]) => (
            <div key={month} className="mb-4">
              <p className="text-xs text-muted-foreground font-bold mb-2">{month}</p>
              <div className="space-y-2">
                {items.map(tx => {
                  const s    = TYPE_STYLE[tx.type] ?? TYPE_STYLE.payment;
                  const Icon = s.icon;
                  return (
                    <div key={tx.id} className="bg-background border rounded-2xl p-3.5 flex items-center gap-3 shadow-sm">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${s.bg}`}>
                        <Icon className={`w-5 h-5 ${s.color}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm line-clamp-1">{tx.description}</p>
                        <p className="text-xs text-muted-foreground">{formatDate(tx.createdAt)}</p>
                      </div>
                      <p className={`font-extrabold text-sm shrink-0 ${tx.type === "payment" ? "text-red-500" : "text-green-600"}`}>
                        {s.sign}€{tx.amount.toFixed(2)}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
