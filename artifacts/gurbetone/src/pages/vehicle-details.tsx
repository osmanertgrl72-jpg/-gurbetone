import { useGetVehicle, getGetVehicleQueryKey } from "@workspace/api-client-react";
import { useTranslation } from "@/contexts/i18n-context";
import { useParams, Link } from "wouter";
import { MapPin, Car, Euro, ChevronLeft, Phone, Mail, User, Gauge, Calendar, Fuel, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function VehicleDetailsPage() {
  const { t } = useTranslation();
  const params = useParams();
  const id = Number(params.id);

  const { data: item, isLoading } = useGetVehicle(
    id,
    { query: { enabled: !!id, queryKey: getGetVehicleQueryKey(id) } }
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
        <h1 className="text-2xl font-bold">İlan bulunamadı.</h1>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/20 pb-20">
      <div className="container mx-auto px-4 py-6">
        <Link href="/araclar" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary mb-6 transition-colors">
          <ChevronLeft className="w-4 h-4 mr-1" /> Araç İlanlarına Dön
        </Link>
        
        {/* Gallery */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8 h-[50dvh] min-h-[400px]">
          <div className="md:col-span-3 h-full rounded-2xl overflow-hidden bg-muted relative group">
            {item.images?.[0] ? (
              <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Car className="w-20 h-20 text-muted-foreground opacity-20" />
              </div>
            )}
             <div className="absolute top-4 left-4 bg-background/90 backdrop-blur px-3 py-1.5 rounded-lg text-sm font-bold shadow-sm uppercase tracking-wide">
              {item.year}
            </div>
          </div>
          <div className="hidden md:flex flex-col gap-4 h-full">
            <div className="flex-1 rounded-2xl overflow-hidden bg-muted relative">
               {item.images?.[1] ? (
                <img src={item.images[1]} alt="" className="w-full h-full object-cover" />
              ) : null}
            </div>
            <div className="flex-1 rounded-2xl overflow-hidden bg-muted relative">
              {item.images?.[2] ? (
                <img src={item.images[2]} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white font-bold cursor-pointer hover:bg-black/60 transition-colors">
                  Tüm Fotoğraflar
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-card border rounded-2xl p-6 md:p-8 shadow-sm">
              <div className="flex flex-col justify-between md:items-start gap-4 mb-6">
                <div>
                  <div className="text-primary font-bold text-lg mb-1 uppercase tracking-widest">{item.make} {item.model}</div>
                  <h1 className="text-3xl font-bold font-display mb-3">{item.title}</h1>
                  <div className="flex items-center text-muted-foreground gap-2">
                    <MapPin className="w-5 h-5 text-primary" />
                    <span className="text-lg">{item.city}, {item.country}</span>
                  </div>
                </div>
                <div className="text-4xl font-bold text-primary flex items-center shrink-0">
                  <Euro className="w-8 h-8 mr-1" />
                  {item.price.toLocaleString()}
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-6 border-y mb-6">
                <div className="bg-muted/30 rounded-xl p-4 flex flex-col items-center justify-center text-center">
                   <Calendar className="w-6 h-6 text-muted-foreground mb-2" />
                   <div className="text-xs text-muted-foreground mb-1">Yıl</div>
                   <div className="font-bold text-foreground">{item.year}</div>
                </div>
                <div className="bg-muted/30 rounded-xl p-4 flex flex-col items-center justify-center text-center">
                   <Gauge className="w-6 h-6 text-muted-foreground mb-2" />
                   <div className="text-xs text-muted-foreground mb-1">Kilometre</div>
                   <div className="font-bold text-foreground">{item.mileage?.toLocaleString() || '-'} km</div>
                </div>
                <div className="bg-muted/30 rounded-xl p-4 flex flex-col items-center justify-center text-center">
                   <Fuel className="w-6 h-6 text-muted-foreground mb-2" />
                   <div className="text-xs text-muted-foreground mb-1">Yakıt</div>
                   <div className="font-bold text-foreground capitalize">{item.fuelType || '-'}</div>
                </div>
                <div className="bg-muted/30 rounded-xl p-4 flex flex-col items-center justify-center text-center">
                   <Settings2 className="w-6 h-6 text-muted-foreground mb-2" />
                   <div className="text-xs text-muted-foreground mb-1">Vites</div>
                   <div className="font-bold text-foreground capitalize">{item.transmission || '-'}</div>
                </div>
              </div>

              <h2 className="text-xl font-bold font-display mb-4">Açıklama</h2>
              <div className="prose max-w-none text-muted-foreground leading-relaxed whitespace-pre-wrap">
                {item.description || "Açıklama bulunmuyor."}
              </div>
            </div>
          </div>

          <div className="lg:col-span-1 space-y-6">
            <div className="bg-card border rounded-2xl p-6 shadow-sm sticky top-24">
              <h3 className="font-bold text-lg mb-6 pb-2 border-b">Satıcı Bilgileri</h3>
              
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                   <User className="w-8 h-8 text-muted-foreground" />
                </div>
                <div>
                  <div className="font-bold text-lg">İlan Sahibi</div>
                  <div className="text-sm text-muted-foreground">Bireysel Üye</div>
                </div>
              </div>

              <div className="space-y-3">
                <Button className="w-full rounded-xl gap-2 font-bold h-12 text-base bg-green-600 hover:bg-green-700 text-white border-0">
                  <Phone className="w-5 h-5" /> Numarayı Göster
                </Button>
                <Button variant="outline" className="w-full rounded-xl gap-2 h-12 font-medium">
                  <Mail className="w-5 h-5" /> Mesaj Gönder
                </Button>
              </div>

               <div className="mt-6 pt-6 border-t text-sm text-muted-foreground text-center">
                İlan No: <span className="font-medium text-foreground">#{item.id}</span>
                <br/>
                {new Date(item.createdAt).toLocaleDateString()}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
