import React, { useState } from "react";
import { Link } from "wouter";
import { useGetBusinesses } from "@workspace/api-client-react";
import { 
  Search, Filter, MapPin, Star, Store, ChevronLeft, Phone, Navigation
} from "lucide-react";

export default function BusinessesPage() {
  const [search, setSearch] = useState("");
  const { data: businesses, isLoading } = useGetBusinesses();

  return (
    <div className="flex flex-col w-full min-h-screen bg-muted/20">
      {/* Header */}
      <div className="bg-background pt-4 pb-4 px-6 border-b sticky top-0 z-10">
        <div className="flex items-center gap-3 mb-4">
          <Link href="/" className="p-2 -ml-2 bg-muted rounded-full text-foreground hover:bg-muted/80 transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-xl font-extrabold">İşletmeler</h1>
        </div>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
              <Search className="w-4 h-4 text-muted-foreground" />
            </div>
            <input 
              type="text" 
              placeholder="İşletme ara..." 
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
      <div className="px-6 py-4 flex gap-2 overflow-x-auto scrollbar-hide -mx-6 px-6">
        {['Tümü', 'Restoran', 'Market', 'Kuaför', 'Sağlık', 'Hizmet'].map((cat, i) => (
          <button key={cat} className={`px-4 py-1.5 rounded-full text-xs font-bold shrink-0 transition-colors ${i === 0 ? 'bg-foreground text-background shadow-sm' : 'bg-background border text-muted-foreground hover:bg-muted'}`}>
            {cat}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="px-6 pb-8 space-y-4">
        {isLoading ? (
          [1,2,3,4,5].map(i => (
            <div key={i} className="flex gap-4 p-4 bg-background border rounded-2xl">
              <div className="w-16 h-16 bg-muted animate-pulse rounded-xl"></div>
              <div className="flex-1 space-y-2">
                <div className="w-2/3 h-4 bg-muted animate-pulse rounded-md"></div>
                <div className="w-1/2 h-3 bg-muted animate-pulse rounded-md"></div>
              </div>
            </div>
          ))
        ) : businesses && businesses.length > 0 ? (
          businesses.map(biz => (
            <div key={biz.id} className="bg-background border rounded-2xl shadow-sm hover:shadow-md transition-shadow">
              {/* Tappable info area */}
              <Link href={`/isletmeler/${biz.id}`} className="flex gap-4 p-4 group">
                <div className="w-20 h-20 bg-muted rounded-xl overflow-hidden shrink-0 relative">
                  {biz.logo ? (
                    <img src={biz.logo} alt={biz.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center"
                      style={{background:`linear-gradient(135deg, hsl(${(biz.name.charCodeAt(0)*7)%360},55%,35%) 0%, hsl(${(biz.name.charCodeAt(0)*7+40)%360},60%,45%) 100%)`}}>
                      <span className="text-white text-2xl font-extrabold">{biz.name.charAt(0).toUpperCase()}</span>
                    </div>
                  )}
                  {biz.featured && (
                    <div className="absolute top-0 left-0 w-full h-1 bg-secondary" />
                  )}
                </div>
                <div className="flex-1 min-w-0 py-0.5">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="font-bold text-base line-clamp-1 group-hover:text-primary transition-colors pr-2">{biz.name}</h3>
                    {biz.rating && (
                      <div className="flex items-center gap-0.5 shrink-0 bg-secondary/10 px-1.5 py-0.5 rounded">
                        <Star className="w-3 h-3 fill-secondary text-secondary" />
                        <span className="text-[10px] font-extrabold">{biz.rating}</span>
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mb-2 font-medium">
                    <MapPin className="w-3 h-3" /> {biz.city}, {biz.country}
                  </p>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-bold bg-muted px-2 py-1 rounded-md text-foreground/70">{biz.category}</span>
                    {biz.verified && (
                      <span className="text-[10px] font-bold bg-blue-100 text-blue-700 px-2 py-1 rounded-md">Onaylı</span>
                    )}
                  </div>
                </div>
              </Link>
              {/* Action buttons — separate from the Link to avoid nested <a> */}
              <div className="flex gap-2 px-4 pb-4">
                {(biz as any).phone ? (
                  <a href={`tel:${(biz as any).phone}`}
                    className="flex items-center gap-1.5 flex-1 justify-center py-2 bg-primary/10 hover:bg-primary/20 text-primary rounded-xl text-xs font-bold transition-colors">
                    <Phone className="w-3.5 h-3.5" />Ara
                  </a>
                ) : (
                  <button className="flex items-center gap-1.5 flex-1 justify-center py-2 bg-primary/10 text-primary rounded-xl text-xs font-bold opacity-40 cursor-default">
                    <Phone className="w-3.5 h-3.5" />Ara
                  </button>
                )}
                <a href={`https://maps.google.com/?q=${encodeURIComponent(biz.name + ' ' + biz.city)}`}
                  target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1.5 flex-1 justify-center py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-xl text-xs font-bold transition-colors">
                  <Navigation className="w-3.5 h-3.5" />Yol Tarifi
                </a>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Store className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="font-bold text-lg mb-1">İşletme Bulunamadı</h3>
            <p className="text-sm text-muted-foreground">Arama kriterlerinize uygun sonuç yok.</p>
          </div>
        )}
      </div>
    </div>
  );
}