import React, { useState } from "react";
import { Link, useParams } from "wouter";
import { useGetRealEstate } from "@workspace/api-client-react";
import { 
  ChevronLeft, MapPin, Share2, Heart, Home as HomeIcon, CheckCircle2, Phone, MessageSquare
} from "lucide-react";

export default function RealEstateDetailsPage() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);
  const { data: estate, isLoading } = useGetRealEstate(id);
  const [activeImage, setActiveImage] = useState(0);

  if (isLoading) {
    return (
      <div className="flex flex-col w-full min-h-screen bg-background animate-pulse">
        <div className="h-80 bg-muted w-full"></div>
        <div className="p-6">
          <div className="h-8 bg-muted w-3/4 rounded-lg mb-2"></div>
          <div className="h-10 bg-muted w-1/3 rounded-lg mb-6"></div>
          <div className="flex gap-4 mb-6">
            <div className="h-16 bg-muted flex-1 rounded-xl"></div>
            <div className="h-16 bg-muted flex-1 rounded-xl"></div>
            <div className="h-16 bg-muted flex-1 rounded-xl"></div>
          </div>
          <div className="h-40 bg-muted w-full rounded-2xl mb-6"></div>
        </div>
      </div>
    );
  }

  if (!estate) return <div className="p-6 text-center">Bulunamadı</div>;

  return (
    <div className="flex flex-col w-full min-h-screen bg-background pb-28 relative">
      {/* Top Bar */}
      <div className="absolute top-0 w-full z-10 flex justify-between items-center p-4">
        <Link href="/emlak" className="w-10 h-10 bg-background/50 backdrop-blur-md rounded-full flex items-center justify-center text-foreground hover:bg-background/80 transition-colors">
          <ChevronLeft className="w-6 h-6 -ml-0.5" />
        </Link>
        <div className="flex gap-2">
          <button className="w-10 h-10 bg-background/50 backdrop-blur-md rounded-full flex items-center justify-center text-foreground hover:bg-background/80 transition-colors">
            <Share2 className="w-5 h-5" />
          </button>
          <button className="w-10 h-10 bg-background/50 backdrop-blur-md rounded-full flex items-center justify-center text-foreground hover:bg-background/80 transition-colors">
            <Heart className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Image Gallery */}
      <div className="h-[40vh] bg-muted relative">
        {estate.images && estate.images.length > 0 ? (
          <>
            <img src={estate.images[activeImage]} alt={estate.title} className="w-full h-full object-cover" />
            <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-1.5">
              {estate.images.map((_, i) => (
                <button 
                  key={i} 
                  onClick={() => setActiveImage(i)}
                  className={`w-2 h-2 rounded-full transition-all ${i === activeImage ? 'bg-background w-4' : 'bg-background/50'}`}
                />
              ))}
            </div>
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <HomeIcon className="w-16 h-16 text-muted-foreground/30" />
          </div>
        )}
        <div className="absolute top-4 right-4 bg-secondary text-secondary-foreground text-xs font-bold px-3 py-1.5 rounded-lg shadow-sm">
          {estate.type === 'rent' ? 'Kiralık' : 'Satılık'}
        </div>
      </div>

      <div className="px-6 pt-6">
        {/* Header */}
        <div className="mb-6">
          <div className="flex justify-between items-start mb-2">
            <h1 className="text-2xl font-extrabold leading-tight pr-4">{estate.title}</h1>
          </div>
          <div className="text-3xl font-extrabold text-primary mb-2">
            {estate.price.toLocaleString()} {estate.currency === 'EUR' ? '€' : estate.currency}
          </div>
          <p className="text-sm text-muted-foreground flex items-center gap-1.5 font-medium">
            <MapPin className="w-4 h-4" /> {estate.district ? `${estate.district}, ` : ''}{estate.city}, {estate.country}
          </p>
        </div>

        {/* Quick Stats */}
        <div className="flex justify-between items-center bg-muted/30 p-4 rounded-2xl border mb-8">
          <div className="text-center">
            <p className="text-xs text-muted-foreground font-bold mb-1">Oda Sayısı</p>
            <p className="text-lg font-extrabold text-foreground">{estate.rooms}</p>
          </div>
          <div className="w-px h-10 bg-border"></div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground font-bold mb-1">Metrekare</p>
            <p className="text-lg font-extrabold text-foreground">{estate.area} m²</p>
          </div>
          <div className="w-px h-10 bg-border"></div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground font-bold mb-1">Kat</p>
            <p className="text-lg font-extrabold text-foreground">{estate.floor !== null ? estate.floor : '-'}</p>
          </div>
        </div>

        {/* Description */}
        <div className="space-y-6">
          <section>
            <h2 className="text-lg font-extrabold mb-3">Açıklama</h2>
            <div className="text-sm text-foreground/80 leading-relaxed font-medium whitespace-pre-wrap">
              {estate.description || "Bu ilan için henüz bir açıklama girilmemiş."}
            </div>
          </section>

          {/* Features */}
          {estate.features && estate.features.length > 0 && (
            <section>
              <h2 className="text-lg font-extrabold mb-3">Özellikler</h2>
              <div className="grid grid-cols-2 gap-3">
                {estate.features.map((feature, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm font-medium">
                    <CheckCircle2 className="w-4 h-4 text-secondary" />
                    {feature}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Fixed Bottom Actions */}
      <div className="fixed bottom-0 w-full max-w-[480px] p-4 bg-background border-t pb-safe z-50 shadow-[0_-4px_20px_-10px_rgba(0,0,0,0.1)]">
        <div className="flex gap-3">
          <button className="flex-1 bg-primary text-primary-foreground font-bold text-base h-14 rounded-2xl shadow-lg shadow-primary/30 flex items-center justify-center gap-2 active:scale-[0.98] transition-transform">
            <MessageSquare className="w-5 h-5" />
            Mesaj
          </button>
          <button className="w-14 h-14 bg-green-100 text-green-600 rounded-2xl flex items-center justify-center shrink-0 active:scale-[0.98] transition-transform">
            <Phone className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
}