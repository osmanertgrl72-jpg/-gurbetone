import React from "react";
import { Link, useParams } from "wouter";
import { useGetBusiness } from "@workspace/api-client-react";
import { 
  ChevronLeft, MapPin, Star, Phone, Globe, Mail, Clock, Share2, Heart
} from "lucide-react";

export default function BusinessDetailsPage() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);
  const { data: biz, isLoading } = useGetBusiness(id);

  if (isLoading) {
    return (
      <div className="flex flex-col w-full min-h-screen bg-background animate-pulse">
        <div className="h-64 bg-muted w-full rounded-b-3xl"></div>
        <div className="px-6 -mt-10">
          <div className="w-24 h-24 bg-muted border-4 border-background rounded-2xl mb-4"></div>
          <div className="h-8 bg-muted w-2/3 rounded-lg mb-2"></div>
          <div className="h-4 bg-muted w-1/3 rounded-md mb-6"></div>
          <div className="space-y-3">
            <div className="h-12 bg-muted w-full rounded-xl"></div>
            <div className="h-12 bg-muted w-full rounded-xl"></div>
            <div className="h-12 bg-muted w-full rounded-xl"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!biz) return <div className="p-6 text-center">Bulunamadı</div>;

  return (
    <div className="flex flex-col w-full min-h-screen bg-muted/10 pb-20">
      {/* Top Bar (Transparent) */}
      <div className="absolute top-0 w-full z-10 flex justify-between items-center p-4">
        <Link href="/isletmeler" className="w-10 h-10 bg-background/50 backdrop-blur-md rounded-full flex items-center justify-center text-foreground hover:bg-background/80 transition-colors">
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

      {/* Cover Image */}
      <div className="h-64 bg-muted relative rounded-b-[40px] shadow-sm overflow-hidden">
        {biz.coverImage ? (
          <img src={biz.coverImage} alt={biz.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-primary/80 to-primary/40"></div>
        )}
      </div>

      {/* Content */}
      <div className="px-6 -mt-12 relative z-10">
        <div className="flex justify-between items-end mb-4">
          <div className="w-24 h-24 bg-background rounded-2xl shadow-lg border-4 border-background overflow-hidden shrink-0">
            {biz.logo ? (
              <img src={biz.logo} alt={biz.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-muted flex items-center justify-center text-3xl font-bold text-muted-foreground">
                {biz.name.charAt(0)}
              </div>
            )}
          </div>
          {biz.rating && (
            <div className="bg-background rounded-full px-3 py-1.5 shadow-sm border flex items-center gap-1 mb-2">
              <Star className="w-4 h-4 fill-secondary text-secondary" />
              <span className="font-extrabold text-sm">{biz.rating}</span>
              <span className="text-xs text-muted-foreground ml-1 font-medium">({biz.reviewCount || 0})</span>
            </div>
          )}
        </div>

        <div className="mb-6">
          <h1 className="text-2xl font-extrabold leading-tight mb-1">{biz.name}</h1>
          <p className="text-sm font-medium text-primary bg-primary/10 inline-block px-2 py-0.5 rounded-md mb-3">{biz.category}</p>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {biz.description || "Bu işletme hakkında henüz bir açıklama bulunmuyor."}
          </p>
        </div>

        {/* Info Cards */}
        <div className="space-y-3 mb-8">
          {biz.address && (
            <div className="flex items-center gap-3 bg-background p-4 rounded-2xl border shadow-sm">
              <div className="w-10 h-10 bg-primary/10 text-primary rounded-full flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-muted-foreground mb-0.5">Adres</p>
                <p className="text-sm font-semibold">{biz.address}</p>
                <p className="text-xs text-muted-foreground">{biz.city}, {biz.country}</p>
              </div>
            </div>
          )}

          {biz.phone && (
            <a href={`tel:${biz.phone}`} className="flex items-center gap-3 bg-background p-4 rounded-2xl border shadow-sm active:bg-muted transition-colors">
              <div className="w-10 h-10 bg-green-100 text-green-600 rounded-full flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-bold text-muted-foreground mb-0.5">Telefon</p>
                <p className="text-sm font-semibold">{biz.phone}</p>
              </div>
              <ChevronLeft className="w-5 h-5 text-muted-foreground rotate-180" />
            </a>
          )}

          {biz.website && (
            <a href={biz.website.startsWith('http') ? biz.website : `https://${biz.website}`} target="_blank" rel="noreferrer" className="flex items-center gap-3 bg-background p-4 rounded-2xl border shadow-sm active:bg-muted transition-colors">
              <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center shrink-0">
                <Globe className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-bold text-muted-foreground mb-0.5">Website</p>
                <p className="text-sm font-semibold text-blue-600">{biz.website.replace(/^https?:\/\//, '')}</p>
              </div>
              <ChevronLeft className="w-5 h-5 text-muted-foreground rotate-180" />
            </a>
          )}
        </div>

        {/* Action Button */}
        <button className="w-full bg-primary text-primary-foreground font-bold text-base h-14 rounded-2xl shadow-lg shadow-primary/30 active:scale-[0.98] transition-transform">
          Mesaj Gönder
        </button>
      </div>
    </div>
  );
}