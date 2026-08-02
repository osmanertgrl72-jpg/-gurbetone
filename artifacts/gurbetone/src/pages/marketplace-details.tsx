import { useGetMarketplaceItem, getGetMarketplaceItemQueryKey } from "@workspace/api-client-react";
import { useTranslation } from "@/contexts/i18n-context";
import { useParams, Link } from "wouter";
import { MapPin, ShoppingBag, Euro, ChevronLeft, Phone, Mail, User, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function MarketplaceItemDetailsPage() {
  const { t } = useTranslation();
  const params = useParams();
  const id = Number(params.id);

  const { data: item, isLoading } = useGetMarketplaceItem(
    id,
    { query: { enabled: !!id, queryKey: getGetMarketplaceItemQueryKey(id) } }
  );

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12 animate-pulse space-y-8">
         <div className="h-96 bg-muted rounded-2xl w-full"></div>
      </div>
    );
  }

  if (!item) {
    return (
       <div className="min-h-screen flex items-center justify-center">
        <h1 className="text-2xl font-bold">Ürün bulunamadı.</h1>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/20 pb-20">
      <div className="container mx-auto px-4 py-6">
        <Link href="/ikinciel" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary mb-6 transition-colors">
          <ChevronLeft className="w-4 h-4 mr-1" /> İkinci El'e Dön
        </Link>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Images */}
          <div className="space-y-4">
             <div className="aspect-square rounded-2xl overflow-hidden bg-white border shadow-sm relative group">
              {item.images?.[0] ? (
                <img src={item.images[0]} alt={item.title} className="w-full h-full object-contain" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <ShoppingBag className="w-20 h-20 text-muted-foreground opacity-20" />
                </div>
              )}
            </div>
            {item.images && item.images.length > 1 && (
              <div className="flex gap-4 overflow-x-auto pb-2">
                {item.images.slice(1).map((img, i) => (
                  <div key={i} className="w-24 h-24 rounded-xl border bg-white overflow-hidden shrink-0">
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="space-y-6">
            <div className="bg-card border rounded-2xl p-6 md:p-8 shadow-sm">
              <div className="flex gap-2 mb-3">
                 <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold uppercase">
                  {item.category}
                </span>
                <span className="bg-secondary/10 text-secondary-foreground px-3 py-1 rounded-full text-xs font-bold uppercase">
                  Durum: {item.condition}
                </span>
              </div>
              
              <h1 className="text-3xl font-bold font-display mb-4">{item.title}</h1>
              
              <div className="text-4xl font-bold text-primary flex items-center mb-6 pb-6 border-b">
                <Euro className="w-8 h-8 mr-1" />
                {item.price.toLocaleString()}
              </div>

               <div className="space-y-4 mb-8">
                 <div className="flex items-center gap-3 text-muted-foreground">
                    <MapPin className="w-5 h-5 text-primary shrink-0" />
                    <span>{item.city}, {item.country}</span>
                 </div>
                 <div className="flex items-center gap-3 text-muted-foreground">
                    <ShieldCheck className="w-5 h-5 text-green-500 shrink-0" />
                    <span>Güvenli Satıcı</span>
                 </div>
               </div>

              <h2 className="text-xl font-bold font-display mb-3">Ürün Açıklaması</h2>
              <div className="prose max-w-none text-muted-foreground leading-relaxed whitespace-pre-wrap mb-8">
                {item.description || "Açıklama bulunmuyor."}
              </div>

               <div className="bg-muted/30 p-6 rounded-2xl border">
                 <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                   <User className="w-5 h-5" /> İlan Sahibi
                 </h3>
                 <div className="space-y-3">
                  <Button className="w-full rounded-xl gap-2 font-bold h-12 text-base">
                    <Mail className="w-5 h-5" /> Mesaj Gönder
                  </Button>
                  <Button variant="outline" className="w-full rounded-xl gap-2 h-12 font-medium">
                    <Phone className="w-5 h-5" /> Telefonu Göster
                  </Button>
                </div>
                <div className="mt-4 text-center text-xs text-muted-foreground">
                  İlan No: #{item.id} • {new Date(item.createdAt).toLocaleDateString()}
                </div>
               </div>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}
