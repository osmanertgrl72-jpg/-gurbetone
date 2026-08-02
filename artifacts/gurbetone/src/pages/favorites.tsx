import React, { useState, useEffect } from "react";
import { Link } from "wouter";
import { ChevronLeft, Heart, Briefcase, Home as HomeIcon, Car, ShoppingBag, Store, MapPin, Trash2 } from "lucide-react";

const BASE  = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";
const MY_ID = 1;

interface Favorite {
  id: number;
  userId: number;
  itemId: number;
  itemType: string;
  createdAt: string;
  item?: any;
}

const TYPE_CONFIG: Record<string, { icon: React.ElementType; color: string; label: string; href: (id: number) => string }> = {
  job:         { icon: Briefcase,  color: "bg-amber-100 text-amber-600",   label: "İş İlanı",  href: id => `/isler/${id}` },
  realestate:  { icon: HomeIcon,   color: "bg-emerald-100 text-emerald-600",label: "Emlak",    href: id => `/emlak/${id}` },
  vehicle:     { icon: Car,        color: "bg-rose-100 text-rose-600",     label: "Araç",      href: id => `/araclar/${id}` },
  marketplace: { icon: ShoppingBag,color: "bg-purple-100 text-purple-600", label: "İkinci El", href: id => `/ikinciel/${id}` },
  business:    { icon: Store,      color: "bg-blue-100 text-blue-600",     label: "İşletme",   href: id => `/isletmeler/${id}` },
};

// Demo favoriler (API henüz veri yokken)
const DEMO_FAVORITES: Favorite[] = [
  { id:1, userId:1, itemId:1, itemType:"job",        createdAt:new Date().toISOString(), item:{ title:"Yazılım Geliştirici", companyName:"Tech GmbH", city:"Berlin" } },
  { id:2, userId:1, itemId:1, itemType:"realestate",  createdAt:new Date().toISOString(), item:{ title:"3+1 Merkezi Daire Frankfurt", city:"Frankfurt", price:1650, currency:"EUR" } },
  { id:3, userId:1, itemId:1, itemType:"vehicle",     createdAt:new Date().toISOString(), item:{ title:"VW Golf 2020 · 45.000 km", city:"Hamburg", price:18500, currency:"EUR" } },
  { id:4, userId:1, itemId:1, itemType:"business",    createdAt:new Date().toISOString(), item:{ name:"Döner Fatma", city:"München", category:"Yemek & Restoran" } },
];

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeType, setType] = useState("Tümü");

  useEffect(() => {
    fetch(`${BASE}/api/favorites?userId=${MY_ID}`)
      .then(r => r.json())
      .then(d => setFavorites(Array.isArray(d) && d.length > 0 ? d : DEMO_FAVORITES))
      .catch(() => setFavorites(DEMO_FAVORITES))
      .finally(() => setLoading(false));
  }, []);

  async function remove(id: number) {
    setFavorites(prev => prev.filter(f => f.id !== id));
    await fetch(`${BASE}/api/favorites/${id}`, { method: "DELETE" }).catch(() => {});
  }

  const types      = ["Tümü", ...Array.from(new Set(favorites.map(f => f.itemType)))];
  const filtered   = activeType === "Tümü" ? favorites : favorites.filter(f => f.itemType === activeType);
  const typeLabel  = (t: string) => TYPE_CONFIG[t]?.label ?? t;

  return (
    <div className="flex flex-col w-full min-h-screen bg-muted/20 pb-8">
      <div className="bg-background pt-4 pb-4 px-5 border-b sticky top-0 z-10 flex items-center gap-3">
        <Link href="/profil" className="p-2 -ml-2 bg-muted rounded-full hover:bg-muted/80 transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-xl font-extrabold flex-1">Favorilerim</h1>
        <span className="text-xs font-bold text-muted-foreground">{favorites.length} kayıt</span>
      </div>

      {/* Tür filtresi */}
      {types.length > 1 && (
        <div className="flex gap-2 px-5 py-3 overflow-x-auto scrollbar-hide bg-background border-b">
          {types.map(t => (
            <button key={t} onClick={() => setType(t)}
              className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${
                activeType === t ? "bg-foreground text-background shadow-sm" : "bg-muted text-muted-foreground"
              }`}>
              {t === "Tümü" ? "Tümü" : typeLabel(t)}
            </button>
          ))}
        </div>
      )}

      <div className="px-5 pt-4 space-y-3">
        {loading ? (
          Array.from({length:4}).map((_,i) => (
            <div key={i} className="bg-background border rounded-2xl p-4 h-20 animate-pulse" />
          ))
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-center">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
              <Heart className="w-8 h-8 text-muted-foreground" />
            </div>
            <p className="font-bold text-base">Bu kategoride favori yok</p>
            <p className="text-sm text-muted-foreground mt-1">İlanlar, araçlar ve işletmeleri favorilere ekleyin.</p>
            <Link href="/" className="mt-4 px-6 py-3 rounded-xl font-bold text-sm text-white"
              style={{background:"linear-gradient(135deg,#1B3A7A,#2563EB)"}}>
              Keşfet
            </Link>
          </div>
        ) : (
          filtered.map(fav => {
            const cfg  = TYPE_CONFIG[fav.itemType];
            const Icon = cfg?.icon ?? Heart;
            const href = cfg?.href(fav.itemId) ?? "/";
            const item = fav.item ?? {};
            const title  = item.title ?? item.name ?? "İlan";
            const sub    = item.city ? `${item.companyName ? item.companyName + " · " : ""}${item.city}` : (item.category ?? "");
            const price  = item.price ? `${item.price.toLocaleString()} ${item.currency === "EUR" ? "€" : item.currency}` : "";

            return (
              <div key={fav.id} className="bg-background border rounded-2xl shadow-sm flex items-center gap-3.5 pr-2">
                <Link href={href} className="flex items-center gap-3.5 p-4 flex-1 min-w-0">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${cfg?.color ?? "bg-muted text-muted-foreground"}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-bold text-sm line-clamp-1">{title}</p>
                      {price && <span className="text-xs font-extrabold text-primary shrink-0">{price}</span>}
                    </div>
                    {sub && (
                      <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                        <MapPin className="w-3 h-3 shrink-0" /> {sub}
                      </p>
                    )}
                    <span className={`inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${cfg?.color ?? "bg-muted text-muted-foreground"}`}>
                      {typeLabel(fav.itemType)}
                    </span>
                  </div>
                </Link>
                <button onClick={() => remove(fav.id)}
                  className="w-9 h-9 bg-red-50 hover:bg-red-100 rounded-xl flex items-center justify-center shrink-0 transition-colors">
                  <Trash2 className="w-4 h-4 text-red-500" />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
