import React, { useState } from "react";
import { Link } from "wouter";
import { useGetVehicles } from "@workspace/api-client-react";
import { Search, Filter, MapPin, ChevronLeft, Car, Fuel, Gauge, Calendar } from "lucide-react";

const TYPES   = ["Tümü","Otomobil","SUV","Kamyon","Minivan","Motosiklet","Bisiklet"];
const MAKES   = ["Tümü","VW","BMW","Mercedes","Opel","Ford","Renault","Toyota","Audi"];
const COLORS: Record<string, string> = {
  Otomobil:"bg-blue-100 text-blue-700", SUV:"bg-emerald-100 text-emerald-700",
  Kamyon:"bg-amber-100 text-amber-700", Minivan:"bg-purple-100 text-purple-700",
  Motosiklet:"bg-rose-100 text-rose-700", Bisiklet:"bg-sky-100 text-sky-700",
};

function gradientForMake(make: string) {
  const g: Record<string,string> = {
    VW:"linear-gradient(135deg,#1B3A7A,#2563EB)", BMW:"linear-gradient(135deg,#1a1a2e,#16213e)",
    Mercedes:"linear-gradient(135deg,#1B4332,#2D6A4F)", Opel:"linear-gradient(135deg,#7f1d1d,#be123c)",
    Ford:"linear-gradient(135deg,#1e3a5f,#2563EB)", Renault:"linear-gradient(135deg,#4c1d95,#7c3aed)",
    Toyota:"linear-gradient(135deg,#7c2d12,#c2410c)",
  };
  return g[make] ?? "linear-gradient(135deg,#374151,#6b7280)";
}

export default function VehiclesPage() {
  const [search, setSearch]     = useState("");
  const [activeType, setType]   = useState("Tümü");
  const [activeMake, setMake]   = useState("Tümü");
  const [showFilters, setFilters] = useState(false);

  const params = {
    ...(activeType !== "Tümü" && { type: activeType }),
    ...(activeMake !== "Tümü" && { make: activeMake }),
    ...(search && { search }),
  };
  const { data: vehicles, isLoading } = useGetVehicles(params);

  return (
    <div className="flex flex-col w-full min-h-screen bg-muted/20">
      {/* Header */}
      <div className="bg-background pt-4 pb-4 px-5 border-b sticky top-0 z-10">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <Link href="/" className="p-2 -ml-2 bg-muted rounded-full hover:bg-muted/80 transition-colors">
              <ChevronLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-xl font-extrabold">Araçlar</h1>
          </div>
          <button onClick={() => setFilters(!showFilters)}
            className={`flex items-center gap-1.5 text-sm font-bold px-3 py-1.5 rounded-full transition-colors ${showFilters ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary"}`}>
            <Filter className="w-4 h-4" /> Filtre
          </button>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input type="text" placeholder="Marka, model, şehir ara…"
            value={search} onChange={e => setSearch(e.target.value)}
            className="w-full bg-muted/50 h-11 pl-10 pr-4 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/40" />
        </div>
      </div>

      {/* Tür filtresi */}
      <div className="flex gap-2 px-5 py-3 overflow-x-auto scrollbar-hide bg-background border-b">
        {TYPES.map((t, i) => (
          <button key={t} onClick={() => setType(t)}
            className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${
              activeType === t ? "bg-foreground text-background shadow-sm" : "bg-muted text-muted-foreground"
            }`}>{t}</button>
        ))}
      </div>

      {/* Marka filtresi */}
      {showFilters && (
        <div className="flex gap-2 px-5 py-3 overflow-x-auto scrollbar-hide bg-muted/30 border-b">
          {MAKES.map(m => (
            <button key={m} onClick={() => setMake(m)}
              className={`shrink-0 px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                activeMake === m ? "bg-primary text-primary-foreground" : "bg-background border text-muted-foreground"
              }`}>{m}</button>
          ))}
        </div>
      )}

      {/* İçerik */}
      <div className="px-5 py-5 space-y-4">
        {isLoading ? (
          Array.from({length:3}).map((_,i) => (
            <div key={i} className="bg-background border rounded-3xl overflow-hidden shadow-sm">
              <div className="h-44 bg-muted animate-pulse" />
              <div className="p-4 space-y-2">
                <div className="w-3/4 h-5 bg-muted animate-pulse rounded-md" />
                <div className="w-1/2 h-4 bg-muted animate-pulse rounded-md" />
              </div>
            </div>
          ))
        ) : vehicles && vehicles.length > 0 ? (
          vehicles.map(v => (
            <Link key={v.id} href={`/araclar/${v.id}`}
              className="block bg-background border rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-shadow group">
              {/* Fotoğraf veya gradient */}
              <div className="h-48 relative overflow-hidden">
                {v.images && v.images[0] ? (
                  <img src={v.images[0]} alt={v.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2"
                    style={{background: gradientForMake(v.make)}}>
                    <Car className="w-14 h-14 text-white/30" />
                    <span className="text-white/60 text-sm font-bold">{v.make} {v.model}</span>
                  </div>
                )}
                <div className={`absolute top-3 left-3 text-[10px] font-extrabold px-2.5 py-1 rounded-lg ${COLORS[v.type] ?? "bg-muted text-foreground"}`}>
                  {v.type}
                </div>
                {v.featured && (
                  <div className="absolute top-3 right-3 bg-secondary text-secondary-foreground text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                    ⭐ Öne Çıkan
                  </div>
                )}
                <div className="absolute bottom-3 right-3 bg-background/90 backdrop-blur font-extrabold text-sm px-3 py-1.5 rounded-xl shadow-sm">
                  {v.price.toLocaleString()} {v.currency === "EUR" ? "€" : v.currency}
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-extrabold text-base line-clamp-1 mb-1 group-hover:text-primary transition-colors">{v.title}</h3>
                <p className="flex items-center gap-1 text-xs text-muted-foreground font-medium mb-3">
                  <MapPin className="w-3 h-3" /> {v.city}, {v.country}
                </p>
                <div className="grid grid-cols-3 gap-2 text-xs font-bold bg-muted/40 p-2.5 rounded-xl">
                  <span className="flex flex-col items-center gap-0.5">
                    <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                    <span className="text-[10px] text-muted-foreground">Yıl</span>
                    <span>{v.year}</span>
                  </span>
                  <span className="flex flex-col items-center gap-0.5 border-x border-border">
                    <Gauge className="w-3.5 h-3.5 text-muted-foreground" />
                    <span className="text-[10px] text-muted-foreground">KM</span>
                    <span>{v.mileage ? `${(v.mileage/1000).toFixed(0)}k` : "—"}</span>
                  </span>
                  <span className="flex flex-col items-center gap-0.5">
                    <Fuel className="w-3.5 h-3.5 text-muted-foreground" />
                    <span className="text-[10px] text-muted-foreground">Yakıt</span>
                    <span>{v.fuelType ?? "—"}</span>
                  </span>
                </div>
              </div>
            </Link>
          ))
        ) : (
          <div className="text-center py-14">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Car className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="font-bold text-lg mb-1">Araç Bulunamadı</h3>
            <p className="text-sm text-muted-foreground">Filtrelerinizi değiştirip tekrar deneyin.</p>
          </div>
        )}
      </div>
    </div>
  );
}
