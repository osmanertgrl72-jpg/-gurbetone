import React, { useState } from "react";
import { Link } from "wouter";
import { useTheme } from "@/components/theme-provider";
import { useTranslation } from "@/contexts/i18n-context";
import {
  ChevronLeft, ChevronRight, Moon, Sun, Globe, Bell, BellOff, Lock, Shield,
  Trash2, LogOut, Info, Heart, MessageSquare, Star, UserX, CheckCircle
} from "lucide-react";

interface ToggleProps { checked: boolean; onChange: () => void; }
function Toggle({ checked, onChange }: ToggleProps) {
  return (
    <button onClick={onChange}
      className={`w-12 h-6 rounded-full relative transition-colors ${checked ? "bg-primary" : "bg-muted"}`}>
      <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${checked ? "left-7" : "left-1"}`} />
    </button>
  );
}

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { language: locale, setLanguage: setLocale } = useTranslation();

  const [notifs, setNotifs] = useState({ newListings: true, messages: true, premium: true, system: true });
  const [saved, setSaved]   = useState(false);

  function save() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  const isDark  = theme === "dark";
  const isDE    = locale === "de";

  return (
    <div className="flex flex-col w-full min-h-screen bg-muted/20 pb-10">
      <div className="bg-background pt-4 pb-4 px-5 border-b sticky top-0 z-10 flex items-center gap-3">
        <Link href="/profil" className="p-2 -ml-2 bg-muted rounded-full hover:bg-muted/80 transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-xl font-extrabold">Ayarlar</h1>
        {saved && (
          <div className="ml-auto flex items-center gap-1 text-xs text-green-600 font-bold">
            <CheckCircle className="w-4 h-4" /> Kaydedildi
          </div>
        )}
      </div>

      <div className="px-5 pt-5 space-y-5">

        {/* ── Görünüm ─────────────────────────── */}
        <section>
          <h2 className="text-xs font-extrabold text-muted-foreground uppercase tracking-widest mb-3">Görünüm</h2>
          <div className="bg-background rounded-2xl border shadow-sm overflow-hidden divide-y">
            {/* Karanlık mod */}
            <div className="flex items-center justify-between px-4 py-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                  {isDark ? <Moon className="w-5 h-5 text-indigo-500" /> : <Sun className="w-5 h-5 text-amber-500" />}
                </div>
                <div>
                  <p className="font-bold text-sm">Karanlık Mod</p>
                  <p className="text-xs text-muted-foreground">{isDark ? "Açık" : "Kapalı"}</p>
                </div>
              </div>
              <Toggle checked={isDark} onChange={() => { setTheme(isDark ? "light" : "dark"); save(); }} />
            </div>
          </div>
        </section>

        {/* ── Dil ─────────────────────────────── */}
        <section>
          <h2 className="text-xs font-extrabold text-muted-foreground uppercase tracking-widest mb-3">Dil / Sprache</h2>
          <div className="bg-background rounded-2xl border shadow-sm overflow-hidden divide-y">
            {[
              { code:"tr", label:"Türkçe",  flag:"🇹🇷" },
              { code:"de", label:"Deutsch",  flag:"🇩🇪" },
            ].map(lang => (
              <button key={lang.code}
                onClick={() => { setLocale(lang.code as "tr"|"de"); save(); }}
                className="w-full flex items-center justify-between px-4 py-4">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{lang.flag}</span>
                  <p className="font-bold text-sm">{lang.label}</p>
                </div>
                {locale === lang.code && <CheckCircle className="w-5 h-5 text-primary" />}
              </button>
            ))}
          </div>
        </section>

        {/* ── Bildirimler ─────────────────────── */}
        <section>
          <h2 className="text-xs font-extrabold text-muted-foreground uppercase tracking-widest mb-3">Bildirimler</h2>
          <div className="bg-background rounded-2xl border shadow-sm overflow-hidden divide-y">
            {([
              { key:"newListings", icon:Star,           label:"Yeni İlanlar",          sub:"İş, emlak ve araç ilanları" },
              { key:"messages",    icon:MessageSquare,  label:"Mesajlar",              sub:"Yeni mesaj bildirimleri" },
              { key:"premium",     icon:Shield,         label:"Premium Teklifleri",    sub:"Kampanya ve indirimler" },
              { key:"system",      icon:Bell,           label:"Sistem Bildirimleri",   sub:"Güncellemeler ve duyurular" },
            ] as const).map(({ key, icon:Icon, label, sub }) => (
              <div key={key} className="flex items-center justify-between px-4 py-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center">
                    <Icon className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="font-bold text-sm">{label}</p>
                    <p className="text-xs text-muted-foreground">{sub}</p>
                  </div>
                </div>
                <Toggle checked={notifs[key]} onChange={() => { setNotifs(p => ({ ...p, [key]: !p[key] })); save(); }} />
              </div>
            ))}
          </div>
        </section>

        {/* ── Hesap ───────────────────────────── */}
        <section>
          <h2 className="text-xs font-extrabold text-muted-foreground uppercase tracking-widest mb-3">Hesap</h2>
          <div className="bg-background rounded-2xl border shadow-sm overflow-hidden divide-y">
            {[
              { icon:Lock,    label:"Şifre Değiştir",     href:"/ayarlar/sifre",    color:"text-blue-600",  bg:"bg-blue-100" },
              { icon:Shield,  label:"Gizlilik Ayarları",  href:"/ayarlar/gizlilik", color:"text-green-600", bg:"bg-green-100" },
              { icon:Heart,   label:"Destek Ol",          href:"/destek",           color:"text-rose-600",  bg:"bg-rose-100" },
              { icon:Info,    label:"Hakkında",           href:"/hakkinda",         color:"text-slate-600", bg:"bg-slate-100" },
            ].map(({ icon:Icon, label, href, color, bg }) => (
              <Link key={label} href={href}
                className="flex items-center justify-between px-4 py-4 hover:bg-muted/30 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${bg}`}>
                    <Icon className={`w-4 h-4 ${color}`} />
                  </div>
                  <p className="font-bold text-sm">{label}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </Link>
            ))}
          </div>
        </section>

        {/* ── Tehlikeli Alan ───────────────────── */}
        <section>
          <h2 className="text-xs font-extrabold text-muted-foreground uppercase tracking-widest mb-3">Hesap İşlemleri</h2>
          <div className="bg-background rounded-2xl border shadow-sm overflow-hidden divide-y">
            <Link href="/giris"
              className="flex items-center gap-3 px-4 py-4 hover:bg-muted/30 transition-colors">
              <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center">
                <LogOut className="w-4 h-4 text-amber-600" />
              </div>
              <p className="font-bold text-sm">Çıkış Yap</p>
            </Link>
            <button className="w-full flex items-center gap-3 px-4 py-4 hover:bg-red-50 transition-colors text-left">
              <div className="w-9 h-9 rounded-xl bg-red-100 flex items-center justify-center">
                <UserX className="w-4 h-4 text-red-600" />
              </div>
              <div>
                <p className="font-bold text-sm text-red-600">Hesabı Sil</p>
                <p className="text-xs text-muted-foreground">Tüm verileriniz kalıcı olarak silinir</p>
              </div>
            </button>
          </div>
        </section>

        {/* Versiyon */}
        <p className="text-center text-xs text-muted-foreground pb-4">
          GurbetOne v1.0.0 · KVKK & GDPR Uyumlu
        </p>

      </div>
    </div>
  );
}
