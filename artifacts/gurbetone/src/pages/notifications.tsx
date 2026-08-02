import React, { useState, useEffect } from "react";
import { Link } from "wouter";
import { ChevronLeft, Bell, BellOff, CheckCheck, Briefcase, Home, Car, ShoppingBag, Star, Heart, Info, AlertCircle } from "lucide-react";

const BASE   = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";
const MY_ID  = 1;

interface Notification {
  id: number;
  userId: number;
  type: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  link: string | null;
}

const TYPE_ICON: Record<string, React.ElementType> = {
  job:        Briefcase,
  realestate: Home,
  vehicle:    Car,
  marketplace:ShoppingBag,
  premium:    Star,
  support:    Heart,
  system:     Info,
  warning:    AlertCircle,
};
const TYPE_COLOR: Record<string, string> = {
  job:        "bg-amber-100 text-amber-600",
  realestate: "bg-emerald-100 text-emerald-600",
  vehicle:    "bg-rose-100 text-rose-600",
  marketplace:"bg-purple-100 text-purple-600",
  premium:    "bg-blue-100 text-blue-600",
  support:    "bg-pink-100 text-pink-600",
  system:     "bg-slate-100 text-slate-600",
  warning:    "bg-orange-100 text-orange-600",
};

// Demo bildirimler — API'den henüz veri gelmiyorsa
const DEMO: Notification[] = [
  { id:1, userId:1, type:"job",        title:"Yeni İş İlanı",        message:"Münich'te yazılım geliştirici aranıyor.",         read:false, createdAt: new Date(Date.now()-1000*60*15).toISOString(),    link:"/isler" },
  { id:2, userId:1, type:"realestate", title:"Yeni Emlak İlanı",     message:"Frankfurt'ta 3+1 kiralık daire eklendi.",           read:false, createdAt: new Date(Date.now()-1000*60*60*2).toISOString(),  link:"/emlak" },
  { id:3, userId:1, type:"premium",    title:"Premium Teklifi",       message:"1 ay %50 indirimle Premium'a geçin!",             read:true,  createdAt: new Date(Date.now()-1000*60*60*5).toISOString(),  link:"/premium" },
  { id:4, userId:1, type:"system",     title:"GurbetOne Güncellendi", message:"Yeni özellikler: AI Asistan, Sıla Yolu rehberi.", read:true,  createdAt: new Date(Date.now()-1000*3600*24).toISOString(),  link:null },
  { id:5, userId:1, type:"support",    title:"Teşekkürler!",          message:"GurbetOne'a destek verdiğiniz için teşekkürler.", read:true,  createdAt: new Date(Date.now()-1000*3600*24*2).toISOString(), link:"/destekcilar" },
];

function timeAgo(s: string) {
  const d = Math.floor((Date.now() - new Date(s).getTime()) / 60000);
  if (d < 1)    return "Şimdi";
  if (d < 60)   return `${d} dakika önce`;
  if (d < 1440) return `${Math.floor(d/60)} saat önce`;
  return `${Math.floor(d/1440)} gün önce`;
}

export default function NotificationsPage() {
  const [notifs, setNotifs] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${BASE}/api/notifications?userId=${MY_ID}`)
      .then(r => r.json())
      .then(d => setNotifs(Array.isArray(d) && d.length > 0 ? d : DEMO))
      .catch(() => setNotifs(DEMO))
      .finally(() => setLoading(false));
  }, []);

  async function markRead(id: number) {
    setNotifs(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    await fetch(`${BASE}/api/notifications/${id}/read`, { method: "PATCH" }).catch(() => {});
  }

  async function markAll() {
    setNotifs(prev => prev.map(n => ({ ...n, read: true })));
    await fetch(`${BASE}/api/notifications/read-all?userId=${MY_ID}`, { method: "PATCH" }).catch(() => {});
  }

  const unreadCount = notifs.filter(n => !n.read).length;

  return (
    <div className="flex flex-col w-full min-h-screen bg-muted/20">
      <div className="bg-background pt-4 pb-4 px-5 border-b sticky top-0 z-10 flex items-center gap-3">
        <Link href="/profil" className="p-2 -ml-2 bg-muted rounded-full hover:bg-muted/80 transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-xl font-extrabold flex-1">Bildirimler</h1>
        {unreadCount > 0 && (
          <>
            <span className="text-xs font-bold bg-primary text-primary-foreground px-2 py-0.5 rounded-full">{unreadCount} yeni</span>
            <button onClick={markAll} className="flex items-center gap-1 text-xs font-bold text-primary ml-2">
              <CheckCheck className="w-4 h-4" /> Tümünü oku
            </button>
          </>
        )}
      </div>

      {loading ? (
        <div className="px-5 pt-5 space-y-3">
          {[1,2,3,4].map(i => (
            <div key={i} className="bg-background rounded-2xl p-4 flex gap-3 border">
              <div className="w-11 h-11 bg-muted rounded-2xl animate-pulse shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="w-1/2 h-4 bg-muted animate-pulse rounded" />
                <div className="w-full h-3 bg-muted animate-pulse rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : notifs.length === 0 ? (
        <div className="flex flex-col items-center justify-center flex-1 py-20 px-5 text-center">
          <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mb-6">
            <BellOff className="w-10 h-10 text-muted-foreground" />
          </div>
          <h2 className="text-xl font-extrabold mb-2">Bildirim Yok</h2>
          <p className="text-muted-foreground text-sm">Yeni ilanlar ve güncellemeler burada görünecek.</p>
        </div>
      ) : (
        <div className="px-5 py-4 space-y-2.5">
          {notifs.map(n => {
            const Icon = TYPE_ICON[n.type] ?? Bell;
            const iconClass = TYPE_COLOR[n.type] ?? "bg-muted text-muted-foreground";
            const Content = (
              <div onClick={() => !n.read && markRead(n.id)}
                className={`flex items-start gap-3.5 p-4 rounded-2xl border shadow-sm transition-all cursor-pointer ${
                  n.read ? "bg-background" : "bg-primary/5 border-primary/20 shadow-md"
                }`}>
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${iconClass}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <p className={`text-sm ${n.read ? "font-bold" : "font-extrabold"} line-clamp-1`}>{n.title}</p>
                    {!n.read && <div className="w-2.5 h-2.5 bg-primary rounded-full shrink-0" />}
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">{n.message}</p>
                  <p className="text-[10px] text-muted-foreground mt-1.5 font-medium">{timeAgo(n.createdAt)}</p>
                </div>
              </div>
            );
            return n.link
              ? <Link key={n.id} href={n.link}>{Content}</Link>
              : <div key={n.id}>{Content}</div>;
          })}
        </div>
      )}
    </div>
  );
}
