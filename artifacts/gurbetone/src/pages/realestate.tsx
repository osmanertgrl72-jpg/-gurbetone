import React, { useState } from "react";
import { Link } from "wouter";
import { useGetRealEstateListings } from "@workspace/api-client-react";
import { 
  Search, Filter, MapPin, ChevronLeft, Home as HomeIcon, Map
} from "lucide-react";

export default function RealEstatePage() {
  const [search, setSearch] = useState("");
  const { data: listings, isLoading } = useGetRealEstateListings();

  return (
    <div className="flex flex-col w-full min-h-screen bg-muted/20">
      {/* Header */}
      <div className="bg-background pt-4 pb-4 px-6 border-b sticky top-0 z-10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="p-2 -ml-2 bg-muted rounded-full text-foreground hover:bg-muted/80 transition-colors">
              <ChevronLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-xl font-extrabold">Emlak</h1>
          </div>
          <button className="flex items-center gap-1.5 text-sm font-bold text-primary bg-primary/10 px-3 py-1.5 rounded-full">
            <Map className="w-4 h-4" /> Harita
          </button>
        </div>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
              <Search className="w-4 h-4 text-muted-foreground" />
            </div>
            <input 
              type="text" 
              placeholder="Şehir, ilçe veya kelime..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-muted/50 text-foreground h-11 pl-10 pr-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm font-medium"
            />
          </div>
          <button className="w-11 h-11 bg-primary text-primary-foreground rounded-xl flex items-center justify-center shrink-0 shadow-sm">
            <Filter className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Filters (Horizontal) */}
      <div className="px-6 py-4 flex gap-2 overflow-x-auto scrollbar-hide -mx-6 px-6 bg-background border-b">
        {['Tümü', 'Kiralık', 'Satılık', 'Daire', 'Müstakil', 'Oda'].map((cat, i) => (
          <button key={cat} className={`px-4 py-1.5 rounded-full text-xs font-bold shrink-0 transition-colors ${i === 0 ? 'bg-foreground text-background shadow-sm' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}>
            {cat}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="px-6 py-6 space-y-5">
        {isLoading ? (
          [1,2,3].map(i => (
            <div key={i} className="bg-background border rounded-3xl overflow-hidden shadow-sm">
              <div className="h-48 bg-muted animate-pulse"></div>
              <div className="p-4 space-y-2">
                <div className="w-3/4 h-5 bg-muted animate-pulse rounded-md"></div>
                <div className="w-1/2 h-4 bg-muted animate-pulse rounded-md"></div>
              </div>
            </div>
          ))
        ) : listings && listings.length > 0 ? (
          listings.map(estate => (
            <Link key={estate.id} href={`/emlak/${estate.id}`} className="block bg-background border rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-shadow group">
              <div className="h-56 bg-muted relative overflow-hidden">
                {estate.images && estate.images[0] ? (
                  <img src={estate.images[0]} alt={estate.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center"
                    style={{background: estate.type === 'rent'
                      ? 'linear-gradient(135deg,#1B3A7A 0%,#2d5fc4 100%)'
                      : 'linear-gradient(135deg,#065f46 0%,#059669 100%)'}}>
                    <HomeIcon className="w-14 h-14 text-white/30 mb-2" />
                    <span className="text-white/50 text-xs font-bold">{estate.city}</span>
                  </div>
                )}
                <div className="absolute top-3 left-3 bg-secondary text-secondary-foreground text-xs font-bold px-3 py-1.5 rounded-lg shadow-sm">
                  {estate.type === 'rent' ? 'Kiralık' : 'Satılık'}
                </div>
                <button className="absolute top-3 right-3 w-8 h-8 bg-background/50 backdrop-blur rounded-full flex items-center justify-center">
                  <div className="w-4 h-4 rounded-full border-2 border-foreground"></div>
                </button>
              </div>
              <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-base line-clamp-1 group-hover:text-primary transition-colors pr-2">{estate.title}</h3>
                  <div className="text-lg font-extrabold text-primary shrink-0">
                    {estate.price.toLocaleString()} {estate.currency === 'EUR' ? '€' : estate.currency}
                  </div>
                </div>
                <p className="text-xs text-muted-foreground flex items-center gap-1 mb-3 font-medium">
                  <MapPin className="w-3 h-3" /> {estate.district ? `${estate.district}, ` : ''}{estate.city}
                </p>
                <div className="flex items-center gap-3 text-xs font-bold text-foreground bg-muted/50 p-2.5 rounded-xl justify-around">
                  <span className="flex flex-col items-center"><span className="text-muted-foreground text-[10px]">Oda</span>{estate.rooms}</span>
                  <div className="w-px h-6 bg-border"></div>
                  <span className="flex flex-col items-center"><span className="text-muted-foreground text-[10px]">Alan</span>{estate.area} m²</span>
                  <div className="w-px h-6 bg-border"></div>
                  <span className="flex flex-col items-center"><span className="text-muted-foreground text-[10px]">Kat</span>{estate.floor !== null ? estate.floor : '-'}</span>
                </div>
              </div>
            </Link>
          ))
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <HomeIcon className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="font-bold text-lg mb-1">İlan Bulunamadı</h3>
            <p className="text-sm text-muted-foreground">Arama kriterlerinize uygun emlak ilanı yok.</p>
          </div>
        )}
      </div>
    </div>
  );
}