import { useGetVehicles, getGetVehiclesQueryKey } from "@workspace/api-client-react";
import { useTranslation } from "@/contexts/i18n-context";
import { useState } from "react";
import { Link } from "wouter";
import { Car, MapPin, Filter, Euro, Gauge, Calendar, Fuel } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function VehiclesPage() {
  const { t } = useTranslation();
  const [make, setMake] = useState("");
  const [city, setCity] = useState("");

  const { data: vehicles, isLoading } = useGetVehicles(
    { make, city },
    { query: { queryKey: getGetVehiclesQueryKey({ make, city }) } }
  );

  return (
    <div className="min-h-screen bg-muted/20 pb-20">
      <div className="bg-card border-b">
        <div className="container mx-auto px-4 py-12">
          <h1 className="text-4xl font-bold font-display mb-4">{t("nav.vehicles")}</h1>
          <p className="text-muted-foreground max-w-2xl text-lg">
            İkinci el araba, motosiklet ve ticari araçlar.
          </p>

          <div className="mt-8 flex flex-col md:flex-row gap-4">
            <div className="flex flex-1 gap-3">
               <div className="relative flex-1">
                <Car className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input 
                  type="text"
                  placeholder="Marka, Model (örn: BMW, Golf)"
                  value={make}
                  onChange={(e) => setMake(e.target.value)}
                  className="w-full h-12 pl-10 pr-4 rounded-xl border bg-background focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                />
              </div>
              <div className="relative flex-1 max-w-[200px]">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input 
                  type="text"
                  placeholder="Şehir"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full h-12 pl-10 pr-4 rounded-xl border bg-background focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                />
              </div>
              <Button className="h-12 px-8 rounded-xl font-medium shrink-0">
                Ara
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 mt-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold">
            {isLoading ? "Yükleniyor..." : `${vehicles?.length || 0} İlan`}
          </h2>
          <Button variant="outline" size="sm" className="flex items-center gap-2">
            <Filter className="w-4 h-4" /> Filtrele
          </Button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1,2,3,4].map(i => <div key={i} className="h-[340px] bg-card border rounded-2xl animate-pulse" />)}
          </div>
        ) : vehicles?.length === 0 ? (
          <div className="text-center py-20 bg-card border rounded-2xl">
            <Car className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">İlan Bulunamadı</h3>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {vehicles?.map((v) => (
              <Link key={v.id} href={`/araclar/${v.id}`} className="group">
                <div className="bg-card border rounded-2xl overflow-hidden hover-elevate transition-all duration-300 h-full flex flex-col">
                  
                  <div className="aspect-[4/3] relative bg-muted overflow-hidden">
                    {v.images?.[0] ? (
                      <img src={v.images[0]} alt={v.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                        <Car className="w-12 h-12 opacity-20" />
                      </div>
                    )}
                    
                    <div className="absolute bottom-0 left-0 w-full p-3 bg-gradient-to-t from-black/80 to-transparent pt-12">
                      <div className="font-bold text-xl text-white flex items-center gap-1">
                        <Euro className="w-5 h-5" />
                        {v.price.toLocaleString()}
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-4 flex-1 flex flex-col">
                    <div className="text-sm font-bold text-primary mb-1 uppercase">
                      {v.make} {v.model}
                    </div>
                    <h3 className="font-semibold text-base mb-4 group-hover:text-primary transition-colors line-clamp-2">
                      {v.title}
                    </h3>
                    
                    <div className="grid grid-cols-2 gap-2 mt-auto text-xs text-muted-foreground">
                      <div className="flex items-center gap-1.5 bg-muted/50 p-1.5 rounded">
                        <Calendar className="w-3.5 h-3.5" />
                        {v.year}
                      </div>
                      <div className="flex items-center gap-1.5 bg-muted/50 p-1.5 rounded">
                        <Gauge className="w-3.5 h-3.5" />
                        {v.mileage ? `${v.mileage.toLocaleString()} km` : '-'}
                      </div>
                      <div className="flex items-center gap-1.5 bg-muted/50 p-1.5 rounded">
                        <Fuel className="w-3.5 h-3.5" />
                        {v.fuelType || '-'}
                      </div>
                      <div className="flex items-center gap-1.5 bg-muted/50 p-1.5 rounded truncate">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{v.city}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
