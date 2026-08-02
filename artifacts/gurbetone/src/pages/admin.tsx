import React, { useEffect, useState } from "react";
import { Link } from "wouter";
import {
  ChevronLeft, ShieldCheck, Users, Briefcase, Store, Home as HomeIcon,
  Car, ShoppingBag, TrendingUp, Heart, Repeat, Euro, Activity,
  RefreshCw, CheckCircle, Clock, XCircle, AlertCircle
} from "lucide-react";

interface AdminStats {
  totalUsers: number;
  totalBusinesses: number;
  totalJobs: number;
  totalListings: number;
  activeUsers: number;
  newUsersToday: number;
  listingsByType: { category: string; count: number }[];
}

interface SupportStats {
  totalRevenue: number;
  totalCount: number;
  monthlyRevenue: number;
  monthlyCount: number;
  recurringDonors: number;
  stripeConfigured: boolean;
  iyzicoConfigured: boolean;
  paytrConfigured: boolean;
}

function StatCard({ icon: Icon, label, value, sub, color }: {
  icon: React.ElementType; label: string; value: string | number; sub?: string; color: string;
}) {
  return (
    <div className="bg-background rounded-2xl p-4 border shadow-sm">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <p className="text-2xl font-extrabold">{value}</p>
      <p className="text-sm font-bold text-foreground/70 mt-0.5">{label}</p>
      {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats]     = useState<AdminStats | null>(null);
  const [support, setSupport] = useState<SupportStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState("");

  async function loadData() {
    setLoading(true);
    setError("");
    try {
      const base = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";
      const [s, sup] = await Promise.all([
        fetch(`${base}/api/admin/stats`).then(r => r.json()),
        fetch(`${base}/api/support/stats`).then(r => r.json()),
      ]);
      setStats(s);
      setSupport(sup);
    } catch {
      setError("Veriler yüklenemedi.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadData(); }, []);

  return (
    <div className="flex flex-col w-full min-h-screen bg-muted/20 pb-8">
      {/* Header */}
      <div className="bg-background pt-4 pb-4 px-5 border-b sticky top-0 z-10 flex items-center gap-3">
        <Link href="/profil" className="p-2 -ml-2 bg-muted rounded-full text-foreground hover:bg-muted/80 transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1">
          <h1 className="text-xl font-extrabold flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-primary" />
            Admin Paneli
          </h1>
        </div>
        <button onClick={loadData}
          className="p-2 bg-muted rounded-full text-foreground hover:bg-muted/80 transition-colors">
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
        </button>
      </div>

      {error && (
        <div className="mx-5 mt-4 p-4 bg-red-50 border border-red-200 rounded-2xl text-sm text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {loading ? (
        <div className="px-5 mt-5 grid grid-cols-2 gap-3">
          {Array.from({length:8}).map((_,i) => (
            <div key={i} className="bg-background rounded-2xl p-4 h-28 animate-pulse border" />
          ))}
        </div>
      ) : (
        <>
          {/* ── Kullanıcılar ───────────────────────────────── */}
          <div className="mx-5 mt-5">
            <h2 className="text-xs font-extrabold text-muted-foreground uppercase tracking-widest mb-3">Kullanıcılar</h2>
            <div className="grid grid-cols-2 gap-3">
              <StatCard icon={Users} label="Toplam Kullanıcı" value={stats?.totalUsers ?? 0}
                sub={`+${stats?.newUsersToday ?? 0} bugün`}
                color="bg-blue-100 text-blue-600" />
              <StatCard icon={Activity} label="Aktif Kullanıcı" value={stats?.activeUsers ?? 0}
                color="bg-green-100 text-green-600" />
            </div>
          </div>

          {/* ── İçerik ─────────────────────────────────────── */}
          <div className="mx-5 mt-5">
            <h2 className="text-xs font-extrabold text-muted-foreground uppercase tracking-widest mb-3">İçerik</h2>
            <div className="grid grid-cols-2 gap-3">
              <StatCard icon={Store}    label="İşletme"    value={stats?.totalBusinesses ?? 0} color="bg-indigo-100 text-indigo-600" />
              <StatCard icon={Briefcase} label="İş İlanı"  value={stats?.totalJobs ?? 0}      color="bg-amber-100 text-amber-600" />
              <StatCard icon={HomeIcon} label="Emlak İlanı" value={
                stats?.listingsByType?.find(l => l.category === "Emlak")?.count ?? 0
              } color="bg-emerald-100 text-emerald-600" />
              <StatCard icon={Car}      label="Araç İlanı" value={
                stats?.listingsByType?.find(l => l.category === "Araç")?.count ?? 0
              } color="bg-rose-100 text-rose-600" />
              <StatCard icon={ShoppingBag} label="İkinci El" value={
                stats?.listingsByType?.find(l => l.category === "İkinci El")?.count ?? 0
              } color="bg-purple-100 text-purple-600" />
              <StatCard icon={TrendingUp} label="Toplam İlan" value={stats?.totalListings ?? 0}
                color="bg-sky-100 text-sky-600" />
            </div>
          </div>

          {/* ── Destek Gelirleri ───────────────────────────── */}
          <div className="mx-5 mt-5">
            <h2 className="text-xs font-extrabold text-muted-foreground uppercase tracking-widest mb-3">Destek Gelirleri</h2>
            <div className="grid grid-cols-2 gap-3">
              <StatCard icon={Euro}   label="Toplam Gelir"    value={`€${(support?.totalRevenue ?? 0).toFixed(0)}`}
                sub={`${support?.totalCount ?? 0} bağış`}
                color="bg-amber-100 text-amber-600" />
              <StatCard icon={Heart}  label="Bu Ay"           value={`€${(support?.monthlyRevenue ?? 0).toFixed(0)}`}
                sub={`${support?.monthlyCount ?? 0} bağış`}
                color="bg-rose-100 text-rose-600" />
              <StatCard icon={Repeat} label="Aylık Destekçi"  value={support?.recurringDonors ?? 0}
                color="bg-green-100 text-green-600" />
              <StatCard icon={Users}  label="Toplam Destekçi" value={support?.totalCount ?? 0}
                color="bg-blue-100 text-blue-600" />
            </div>
          </div>

          {/* ── Ödeme Altyapısı Durumu ─────────────────────── */}
          <div className="mx-5 mt-5">
            <h2 className="text-xs font-extrabold text-muted-foreground uppercase tracking-widest mb-3">Ödeme Altyapısı</h2>
            <div className="bg-background rounded-2xl border shadow-sm divide-y">
              {[
                { label: "Stripe",  configured: support?.stripeConfigured,  desc: "AB / Avrupa ödemeleri" },
                { label: "iyzico",  configured: support?.iyzicoConfigured,   desc: "Türkiye ödemeleri" },
                { label: "PayTR",   configured: support?.paytrConfigured,    desc: "Türkiye sanal POS" },
              ].map(({ label, configured, desc }) => (
                <div key={label} className="flex items-center gap-3 px-4 py-3.5">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${configured ? "bg-green-100" : "bg-muted"}`}>
                    {configured
                      ? <CheckCircle className="w-4 h-4 text-green-600" />
                      : <Clock className="w-4 h-4 text-muted-foreground" />
                    }
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-sm">{label}</p>
                    <p className="text-xs text-muted-foreground">{desc}</p>
                  </div>
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                    configured ? "bg-green-100 text-green-700" : "bg-muted text-muted-foreground"
                  }`}>
                    {configured ? "Aktif" : "Bekliyor"}
                  </span>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-2 px-1">
              API anahtarlarını Secrets bölümünden ekleyin: STRIPE_SECRET_KEY, IYZICO_API_KEY, PAYTR_MERCHANT_ID
            </p>
          </div>

          {/* ── Hızlı Bağlantılar ──────────────────────────── */}
          <div className="mx-5 mt-5">
            <h2 className="text-xs font-extrabold text-muted-foreground uppercase tracking-widest mb-3">Hızlı Bağlantılar</h2>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Destekçileri Gör", href: "/destekcilar", icon: Heart,   color: "bg-rose-50  border-rose-200 text-rose-700" },
                { label: "Destek Sayfası",   href: "/destek",      icon: Euro,    color: "bg-amber-50 border-amber-200 text-amber-700" },
                { label: "Premium Sayfası",  href: "/premium",     icon: ShieldCheck, color: "bg-blue-50  border-blue-200 text-blue-700" },
                { label: "Ana Sayfa",        href: "/",            icon: Activity, color: "bg-green-50 border-green-200 text-green-700" },
              ].map(({ label, href, icon: Icon, color }) => (
                <Link key={href} href={href}
                  className={`flex items-center gap-2.5 p-3.5 rounded-2xl border font-bold text-sm transition-opacity hover:opacity-80 ${color}`}>
                  <Icon className="w-4 h-4 shrink-0" /> {label}
                </Link>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
