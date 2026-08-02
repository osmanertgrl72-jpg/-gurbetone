import { useGetBusiness, getGetBusinessQueryKey } from "@workspace/api-client-react";
import { useTranslation } from "@/contexts/i18n-context";
import { useParams, Link } from "wouter";
import { MapPin, Phone, Globe, Star, Mail, CheckCircle, Share2, Heart, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function BusinessDetailsPage() {
  const { t } = useTranslation();
  const params = useParams();
  const id = Number(params.id);

  const { data: business, isLoading } = useGetBusiness(
    id,
    { query: { enabled: !!id, queryKey: getGetBusinessQueryKey(id) } }
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-muted/20 animate-pulse">
        <div className="h-64 bg-muted w-full" />
        <div className="container mx-auto px-4 -mt-16">
          <div className="max-w-4xl mx-auto bg-card rounded-2xl p-8 border h-[400px]"></div>
        </div>
      </div>
    );
  }

  if (!business) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <h1 className="text-2xl font-bold">İşletme bulunamadı.</h1>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/20 pb-20">
      {/* Cover Image */}
      <div className="h-64 md:h-80 bg-muted relative">
        {business.coverImage ? (
          <img src={business.coverImage} alt={business.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-primary/20 to-secondary/20 flex items-center justify-center text-primary">
            Kapak Fotoğrafı Yok
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
        <div className="absolute bottom-4 right-4 flex gap-2">
          <Button variant="secondary" size="icon" className="rounded-full bg-white/20 hover:bg-white/40 text-white border-0 backdrop-blur-sm">
            <Share2 className="w-4 h-4" />
          </Button>
          <Button variant="secondary" size="icon" className="rounded-full bg-white/20 hover:bg-white/40 text-white border-0 backdrop-blur-sm">
            <Heart className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="container mx-auto px-4 -mt-20 relative z-10">
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Main Info Column */}
          <div className="md:col-span-2 space-y-6">
            <div className="bg-card border rounded-2xl p-6 md:p-8 shadow-sm">
              <div className="flex flex-col md:flex-row gap-6 items-start">
                <div className="w-24 h-24 rounded-2xl bg-white border-4 border-card shadow-md overflow-hidden shrink-0 mt-[-60px] md:mt-0 flex items-center justify-center">
                  {business.logo ? (
                    <img src={business.logo} alt={business.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="font-bold text-3xl text-muted-foreground">{business.name.charAt(0)}</span>
                  )}
                </div>
                
                <div className="flex-1 w-full">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="text-sm font-bold text-primary mb-1 uppercase tracking-wider">{business.category}</div>
                      <h1 className="text-3xl font-bold font-display mb-2 flex items-center gap-2">
                        {business.name}
                        {business.verified && <CheckCircle className="w-5 h-5 text-green-500 shrink-0" />}
                      </h1>
                    </div>
                    {business.rating && (
                       <div className="flex items-center gap-1 bg-secondary/10 text-secondary-foreground px-3 py-1.5 rounded-lg font-bold">
                        <Star className="w-4 h-4 fill-secondary text-secondary" />
                        {business.rating} <span className="text-xs font-normal text-muted-foreground ml-1">({business.reviewCount})</span>
                      </div>
                    )}
                  </div>
                  
                  <p className="text-muted-foreground mt-4 leading-relaxed whitespace-pre-wrap">
                    {business.description || "Bu işletme henüz bir açıklama eklememiş."}
                  </p>
                </div>
              </div>
            </div>

            {/* Photos / Services / Reviews could go here */}
            <div className="bg-card border rounded-2xl p-6 md:p-8 shadow-sm">
              <h2 className="text-xl font-bold mb-4 font-display">Hizmetler ve Detaylar</h2>
              <div className="text-center py-10 bg-muted/30 rounded-xl text-muted-foreground">
                Daha fazla detay eklenecektir.
              </div>
            </div>
          </div>

          {/* Contact Column */}
          <div className="md:col-span-1 space-y-6">
            <div className="bg-card border rounded-2xl p-6 shadow-sm sticky top-24">
              <h3 className="font-bold text-lg mb-4 pb-2 border-b">İletişim Bilgileri</h3>
              
              <div className="space-y-4 mb-6">
                <div className="flex gap-3 text-sm">
                  <MapPin className="w-5 h-5 text-primary shrink-0" />
                  <div className="text-foreground">
                    <div className="font-medium">{business.address || "Adres belirtilmemiş"}</div>
                    <div className="text-muted-foreground mt-0.5">{business.city}, {business.country}</div>
                  </div>
                </div>
                
                {business.phone && (
                  <div className="flex items-center gap-3 text-sm">
                    <Phone className="w-5 h-5 text-primary shrink-0" />
                    <a href={`tel:${business.phone}`} className="font-medium hover:text-primary transition-colors">{business.phone}</a>
                  </div>
                )}
                
                {business.email && (
                  <div className="flex items-center gap-3 text-sm">
                    <Mail className="w-5 h-5 text-primary shrink-0" />
                    <a href={`mailto:${business.email}`} className="font-medium hover:text-primary transition-colors">{business.email}</a>
                  </div>
                )}
                
                {business.website && (
                  <div className="flex items-center gap-3 text-sm">
                    <Globe className="w-5 h-5 text-primary shrink-0" />
                    <a href={business.website} target="_blank" rel="noopener noreferrer" className="font-medium hover:text-primary transition-colors truncate">
                      {business.website.replace(/^https?:\/\//, '')}
                    </a>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <Button className="w-full rounded-xl gap-2 font-bold h-12">
                  <MessageSquare className="w-5 h-5" /> Mesaj Gönder
                </Button>
                {business.phone && (
                  <Button variant="outline" className="w-full rounded-xl gap-2 h-12 font-medium">
                    <Phone className="w-5 h-5" /> Ara
                  </Button>
                )}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
