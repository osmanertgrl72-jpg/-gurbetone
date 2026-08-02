import React, { useState } from "react";
import { Link } from "wouter";
import { useGetMarketplaceItems } from "@workspace/api-client-react";
import { Search, Filter, MapPin, ChevronLeft, ShoppingBag, Tag, Clock } from "lucide-react";

const CATS = ["Tümü","Elektronik","Mobilya","Giyim","Kitap","Araç Gereç","Oyun","Spor","Mutfak","Diğer"];
const COND_LABELS: Record<string,string> = { new:"Sıfır", like_new:"Sıfır gibi", good:"İyi", fair:"Kullanılmış", poor:"Hasarlı" };
const COND_COLORS: Record<string,string> = {
  new:"bg-green-100 text-green-700", like_new:"bg-emerald-100 text-emerald-700",
  good:"bg-blue-100 text-blue-700", fair:"bg-amber-100 text-amber-700", poor:"bg-red-100 text-red-700",
};
const CAT_GRADIENTS: Record<string,string> = {
  Elektronik:"linear-gradient(135deg,#1e3a5f,#2563EB)", Mobilya:"linear-gradient(135deg,#3d1f0d,#a16207)",
  Giyim:"linear-gradient(135deg,#4a044e,#a21caf)", Kitap:"linear-gradient(135deg,#1B4332,#059669)",
  "Araç Gereç":"linear-gradient(135deg,#374151,#6b7280)", Oyun:"linear-gradient(135deg,#7f1d1d,#dc2626)",
  Spor:"linear-gradient(135deg,#1B3A7A,#0ea5e9)", Mutfak:"linear-gradient(135deg,#3b0764,#7c3aed)",
};

function timeAgo(s: string) {
  const d = Math.floor((Date.now() - new Date(s).getTime()) / 60000);
  if (d < 60) return `${d}dk`;
  if (d < 1440) return `${Math.floor(d/60)}sa`;
  return `${Math.floor(d/1440)}g`;
}

export default function MarketplacePage() {
  const [search, setSearch]  = useState("");
  const [activeCat, setCat]  = useState("Tümü");
  const [showFilters, setFilters] = useState(false);
  const [maxPrice, setMaxPrice] = useState("");

  const params = {
    ...(activeCat !== "Tümü" && { category: activeCat }),
    ...(search && { search }),
    ...(maxPrice && { maxPrice: parseFloat(maxPrice) }),
  };
  const { data: items, isLoading } = useGetMarketplaceItems(params);

  return (
    <div className="flex flex-col w-full min-h-screen bg-muted/20">
      {/* Header */}
      <div className="bg-background pt-4 pb-4 px-5 border-b sticky top-0 z-10">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <Link href="/" className="p-2 -ml-2 bg-muted rounded-full hover:bg-muted/80 transition-colors">
              <ChevronLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-xl font-extrabold">İkinci El</h1>
          </div>
          <button onClick={() => setFilters(!showFilters)}
            className={`flex items-center gap-1.5 text-sm font-bold px-3 py-1.5 rounded-full transition-colors ${showFilters ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary"}`}>
            <Filter className="w-4 h-4" /> Filtre
          </button>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input type="text" placeholder="Ürün, kategori veya şehir ara…"
            value={search} onChange={e => setSearch(e.target.value)}
            className="w-full bg-muted/50 h-11 pl-10 pr-4 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/40" />
        </div>
        {showFilters && (
          <div className="mt-2 flex gap-2 items-center">
            <input type="number" placeholder="Maks. fiyat (€)"
              value={maxPrice} onChange={e => setMaxPrice(e.target.value)}
              className="flex-1 bg-muted/50 h-9 px-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
            <button onClick={() => { setMaxPrice(""); setCat("Tümü"); }}
              className="text-xs font-bold text-primary px-3 py-2">Temizle</button>
          </div>
        )}
      </div>

      {/* Kategori filtresi */}
      <div className="flex gap-2 px-5 py-3 overflow-x-auto scrollbar-hide bg-background border-b">
        {CATS.map(c => (
          <button key={c} onClick={() => setCat(c)}
            className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${
              activeCat === c ? "bg-foreground text-background shadow-sm" : "bg-muted text-muted-foreground"
            }`}>{c}</button>
        ))}
      </div>

      {/* Grid */}
      <div className="px-4 py-4 grid grid-cols-2 gap-3">
        {isLoading ? (
          Array.from({length:6}).map((_,i) => (
            <div key={i} className="bg-background border rounded-2xl overflow-hidden">
              <div className="h-36 bg-muted animate-pulse" />
              <div className="p-3 space-y-1.5">
                <div className="w-3/4 h-4 bg-muted animate-pulse rounded" />
                <div className="w-1/2 h-3 bg-muted animate-pulse rounded" />
              </div>
            </div>
          ))
        ) : items && items.length > 0 ? (
          items.map(item => (
            <Link key={item.id} href={`/ikinciel/${item.id}`}
              className="block bg-background border rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow group">
              <div className="h-36 relative overflow-hidden">
                {item.images && item.images[0] ? (
                  <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2"
                    style={{background: CAT_GRADIENTS[item.category] ?? "linear-gradient(135deg,#374151,#6b7280)"}}>
                    <ShoppingBag className="w-8 h-8 text-white/30" />
                    <span className="text-white/50 text-[10px] font-bold">{item.category}</span>
                  </div>
                )}
                <div className={`absolute top-2 left-2 text-[9px] font-extrabold px-1.5 py-0.5 rounded-md ${COND_COLORS[item.condition] ?? "bg-muted text-foreground"}`}>
                  {COND_LABELS[item.condition] ?? item.condition}
                </div>
              </div>
              <div className="p-3">
                <p className="font-bold text-xs line-clamp-2 mb-1.5 group-hover:text-primary transition-colors leading-snug">{item.title}</p>
                <div className="flex items-center justify-between">
                  <p className="font-extrabold text-sm text-primary">{item.price} {item.currency === "EUR" ? "€" : item.currency}</p>
                  <div className="flex items-center gap-0.5 text-[9px] text-muted-foreground">
                    <Clock className="w-2.5 h-2.5" />{timeAgo(item.createdAt)}
                  </div>
                </div>
                <p className="flex items-center gap-0.5 text-[10px] text-muted-foreground mt-1">
                  <MapPin className="w-2.5 h-2.5" />{item.city}
                </p>
              </div>
            </Link>
          ))
        ) : (
          <div className="col-span-2 text-center py-14">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <ShoppingBag className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="font-bold text-lg mb-1">İlan Bulunamadı</h3>
            <p className="text-sm text-muted-foreground">Farklı filtreler veya arama deneyin.</p>
          </div>
        )}
      </div>
    </div>
  );
}
