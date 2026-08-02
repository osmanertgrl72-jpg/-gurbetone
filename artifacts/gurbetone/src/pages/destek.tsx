import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { Heart, ChevronLeft, Repeat, Zap, Lock, CreditCard, Globe, Users, Star, CheckCircle } from "lucide-react";

const PRESET_AMOUNTS = [5, 10, 25, 50];

type PaymentType = "one_time" | "monthly";
type Provider    = "stripe" | "iyzico" | "paytr";

export default function DestekPage() {
  const [, navigate] = useLocation();
  const [amount, setAmount] = useState<number>(10);
  const [customAmount, setCustomAmount] = useState("");
  const [isCustom, setIsCustom] = useState(false);
  const [paymentType, setPaymentType] = useState<PaymentType>("one_time");
  const [provider, setProvider] = useState<Provider>("stripe");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [showOnSupporters, setShowOnSupporters] = useState(true);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const finalAmount = isCustom ? parseFloat(customAmount) || 0 : amount;

  async function handleCheckout() {
    if (finalAmount < 1) {
      setError("Minimum destek tutarı 1 €'dur.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const base = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";
      const resp = await fetch(`${base}/api/support/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: finalAmount,
          type: paymentType,
          displayName: displayName.trim() || null,
          email: email.trim() || null,
          showOnSupporters,
          message: message.trim() || null,
          provider,
          successUrl: `${window.location.origin}${base}/destek/basarili`,
          cancelUrl:  `${window.location.origin}${base}/destek?cancelled=1`,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) { setError(data.error || "Ödeme başlatılamadı."); return; }

      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        navigate(`/destek/basarili?donationId=${data.donationId}`);
      }
    } catch {
      setError("Bağlantı hatası. Lütfen tekrar deneyin.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col w-full min-h-screen bg-muted/20 pb-8">
      {/* Header */}
      <div className="bg-background pt-4 pb-4 px-5 border-b sticky top-0 z-10 flex items-center gap-3">
        <Link href="/" className="p-2 -ml-2 bg-muted rounded-full text-foreground hover:bg-muted/80 transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-xl font-extrabold flex items-center gap-2">
          <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
          GurbetOne'a Destek Ol
        </h1>
      </div>

      {/* Hero Banner */}
      <div className="mx-5 mt-5 rounded-3xl p-6 text-white relative overflow-hidden shadow-lg"
        style={{ background: "linear-gradient(135deg,#0A1628,#1B3A7A)" }}>
        <div className="absolute inset-0 opacity-5"
          style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "20px 20px" }} />
        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-2xl">❤️</span>
            <span className="text-xs font-bold bg-white/20 px-2 py-1 rounded-lg">Topluluk Projesi</span>
          </div>
          <h2 className="text-xl font-extrabold mb-2 leading-snug">
            Almanya'daki Türklerin platformunu birlikte büyütelim
          </h2>
          <p className="text-white/70 text-sm leading-relaxed">
            GurbetOne bağımsız bir platform. Sunucu, geliştirme ve içerik maliyetlerini karşılamak için desteğinize ihtiyacımız var.
          </p>
        </div>
      </div>

      {/* Ne sağlar? */}
      <div className="mx-5 mt-4 grid grid-cols-3 gap-3">
        {[
          { icon: Zap, label: "Hızlı Sunucu", color: "text-amber-500" },
          { icon: Globe, label: "Yeni Özellikler", color: "text-blue-500" },
          { icon: Users, label: "Topluluk", color: "text-green-500" },
        ].map(({ icon: Icon, label, color }) => (
          <div key={label} className="bg-background rounded-2xl p-3 flex flex-col items-center gap-1.5 shadow-sm border">
            <Icon className={`w-6 h-6 ${color}`} />
            <span className="text-[11px] font-bold text-center leading-tight">{label}</span>
          </div>
        ))}
      </div>

      {/* Ödeme Tipi */}
      <div className="mx-5 mt-5">
        <div className="flex bg-muted rounded-2xl p-1 gap-1">
          {[
            { value: "one_time" as PaymentType, label: "Tek Seferlik", icon: Zap },
            { value: "monthly"  as PaymentType, label: "Aylık Destek",  icon: Repeat },
          ].map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              onClick={() => setPaymentType(value)}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${
                paymentType === value
                  ? "bg-background shadow-sm text-foreground"
                  : "text-muted-foreground"
              }`}
            >
              <Icon className="w-4 h-4" /> {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tutar Seçimi */}
      <div className="mx-5 mt-5">
        <h3 className="font-bold text-sm mb-3 text-foreground/70">Destek Tutarı</h3>
        <div className="grid grid-cols-4 gap-2 mb-3">
          {PRESET_AMOUNTS.map(a => (
            <button
              key={a}
              onClick={() => { setAmount(a); setIsCustom(false); setCustomAmount(""); }}
              className={`py-3 rounded-2xl text-sm font-extrabold border-2 transition-all ${
                !isCustom && amount === a
                  ? "bg-primary text-primary-foreground border-primary shadow-md scale-105"
                  : "bg-background border-border text-foreground hover:border-primary/50"
              }`}
            >
              €{a}
            </button>
          ))}
        </div>

        {/* Özel Tutar */}
        <button
          onClick={() => { setIsCustom(true); }}
          className={`w-full py-3 rounded-2xl text-sm font-bold border-2 transition-all mb-2 ${
            isCustom
              ? "border-primary bg-primary/5 text-primary"
              : "bg-background border-border text-muted-foreground hover:border-primary/50"
          }`}
        >
          İstediğim Tutar
        </button>

        {isCustom && (
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl font-extrabold text-muted-foreground">€</span>
            <input
              type="number"
              min="1"
              step="1"
              value={customAmount}
              onChange={e => setCustomAmount(e.target.value)}
              placeholder="Örn: 15"
              className="w-full bg-background border-2 border-primary rounded-2xl pl-10 pr-4 py-3 text-lg font-extrabold focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
        )}
      </div>

      {/* Ödeme Yöntemi */}
      <div className="mx-5 mt-5">
        <h3 className="font-bold text-sm mb-3 text-foreground/70">Ödeme Yöntemi</h3>
        <div className="space-y-2">
          <button
            onClick={() => setProvider("stripe")}
            className={`w-full flex items-center gap-3 p-4 rounded-2xl border-2 transition-all ${
              provider === "stripe" ? "border-primary bg-primary/5" : "border-border bg-background"
            }`}
          >
            <div className="w-9 h-9 bg-indigo-100 rounded-xl flex items-center justify-center shrink-0">
              <CreditCard className="w-5 h-5 text-indigo-600" />
            </div>
            <div className="flex-1 text-left">
              <p className="font-bold text-sm">Kredi / Banka Kartı</p>
              <p className="text-[11px] text-muted-foreground">Visa, Mastercard, Apple Pay, Google Pay</p>
            </div>
            {provider === "stripe" && <CheckCircle className="w-5 h-5 text-primary shrink-0" />}
          </button>

          <button
            onClick={() => setProvider("iyzico")}
            className={`w-full flex items-center gap-3 p-4 rounded-2xl border-2 transition-all ${
              provider === "iyzico" ? "border-primary bg-primary/5" : "border-border bg-background"
            }`}
          >
            <div className="w-9 h-9 bg-orange-100 rounded-xl flex items-center justify-center shrink-0">
              <span className="text-base font-black text-orange-600">İ</span>
            </div>
            <div className="flex-1 text-left">
              <p className="font-bold text-sm">iyzico <span className="text-[11px] font-normal text-muted-foreground">(Türkiye)</span></p>
              <p className="text-[11px] text-muted-foreground">Türk bankası kartlarıyla ödeme</p>
            </div>
            {provider === "iyzico" && <CheckCircle className="w-5 h-5 text-primary shrink-0" />}
          </button>

          <button
            onClick={() => setProvider("paytr")}
            className={`w-full flex items-center gap-3 p-4 rounded-2xl border-2 transition-all ${
              provider === "paytr" ? "border-primary bg-primary/5" : "border-border bg-background"
            }`}
          >
            <div className="w-9 h-9 bg-green-100 rounded-xl flex items-center justify-center shrink-0">
              <span className="text-base font-black text-green-600">P</span>
            </div>
            <div className="flex-1 text-left">
              <p className="font-bold text-sm">PayTR <span className="text-[11px] font-normal text-muted-foreground">(Türkiye)</span></p>
              <p className="text-[11px] text-muted-foreground">PayTR sanal POS ile güvenli ödeme</p>
            </div>
            {provider === "paytr" && <CheckCircle className="w-5 h-5 text-primary shrink-0" />}
          </button>
        </div>
      </div>

      {/* İsim & Görünürlük */}
      <div className="mx-5 mt-5 space-y-3">
        <h3 className="font-bold text-sm text-foreground/70">Destekçi Bilgileri (İsteğe Bağlı)</h3>

        <input
          type="text"
          value={displayName}
          onChange={e => setDisplayName(e.target.value)}
          placeholder="Adınız veya takma adınız"
          className="w-full bg-background border border-border rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
        />

        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="E-posta (fatura için)"
          className="w-full bg-background border border-border rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
        />

        <textarea
          value={message}
          onChange={e => setMessage(e.target.value)}
          placeholder="Bir mesaj bırakın (isteğe bağlı)"
          rows={2}
          className="w-full bg-background border border-border rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
        />

        {/* Destekçiler sayfasında göster */}
        <button
          onClick={() => setShowOnSupporters(!showOnSupporters)}
          className={`w-full flex items-center gap-3 p-4 rounded-2xl border-2 transition-all ${
            showOnSupporters ? "border-primary bg-primary/5" : "border-border bg-background"
          }`}
        >
          <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${
            showOnSupporters ? "bg-primary border-primary" : "border-muted-foreground"
          }`}>
            {showOnSupporters && <CheckCircle className="w-3 h-3 text-white" />}
          </div>
          <div className="text-left">
            <p className="font-bold text-sm">Destekçiler sayfasında görün</p>
            <p className="text-[11px] text-muted-foreground">İsminiz kamuya açık destekçi listesinde yer alır</p>
          </div>
        </button>
      </div>

      {/* Hata */}
      {error && (
        <div className="mx-5 mt-4 p-4 bg-red-50 border border-red-200 rounded-2xl text-sm text-red-700 font-medium">
          {error}
        </div>
      )}

      {/* Ödeme Butonu */}
      <div className="mx-5 mt-6">
        <button
          onClick={handleCheckout}
          disabled={loading || finalAmount < 1}
          className="w-full py-4 rounded-2xl font-extrabold text-base transition-all shadow-lg disabled:opacity-60 disabled:cursor-not-allowed active:scale-95 flex items-center justify-center gap-2"
          style={{ background: "linear-gradient(135deg,#1B3A7A,#2563EB)", color: "white" }}
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              İşleniyor...
            </span>
          ) : (
            <>
              <Heart className="w-5 h-5 fill-white" />
              {finalAmount >= 1 ? `€${finalAmount} Destek Ver${paymentType === "monthly" ? "/ay" : ""}` : "Tutar Seçin"}
            </>
          )}
        </button>

        {/* Güvenlik notu */}
        <div className="flex items-center justify-center gap-1.5 mt-3 text-[11px] text-muted-foreground">
          <Lock className="w-3 h-3" />
          <span>256-bit SSL şifrelemesi · Güvenli ödeme</span>
        </div>
      </div>

      {/* Destekçilere bak */}
      <div className="mx-5 mt-6 flex justify-center">
        <Link href="/destekcilar"
          className="flex items-center gap-2 text-sm font-bold text-primary">
          <Star className="w-4 h-4 fill-primary" />
          Tüm destekçileri gör
        </Link>
      </div>
    </div>
  );
}
