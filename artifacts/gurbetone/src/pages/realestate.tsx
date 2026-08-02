import { useGetRealEstateListings, getGetRealEstateListingsQueryKey, RealEstate } from "@workspace/api-client-react";
import { useTranslation } from "@/contexts/i18n-context";
import { useState } from "react";
import { Link } from "wouter";
import { Search, MapPin, Home as HomeIcon, Maximize, Bed, Filter, Euro } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function RealEstatePage() {
  const { t } = useTranslation();
  const [type, setType] = useState<string>("");
  const [city, setCity] = useState("");

  const { data: listings, isLoading } = useGetRealEstateListings(
    { type: type || undefined, city },
    { query: { queryKey: getGetRealEstateListingsQueryKey({ type: type || undefined, city }) } }
  );

  return (
    <div className="min-h-screen bg-muted/20 pb-20">
      <div className="bg-card border-b">
        <div className="container mx-auto px-4 py-12">
          <h1 className="text-4xl font-bold font-display mb-4">{t("nav.realestate")}</h1>
          <p className="text-muted-foreground max-w-2xl text-lg">
            Kiralık veya satılık ev, daire, ofis ve arsalar.
          </p>

          <div className="mt-8 flex flex-col md:flex-row gap-4">
             <div className="flex gap-2">
                <Button 
                  variant={type === "" ? "default" : "outline"} 
                  onClick={() => setType("")}
                  className="rounded-xl h-12 px-6 bg-background"
                >
                  Tümü
                </Button>
                <Button 
                  variant={type === "rent" ? "default" : "outline"} 
                  onClick={() => setType("rent")}
                  className="rounded-xl h-12 px-6 bg-background"
                >
                  Kiralık
                </Button>
                <Button 
                  variant={type === "sale" ? "default" : "outline"} 
                  onClick={() => setType("sale")}
                  className="rounded-xl h-12 px-6 bg-background"
                >
                  Satılık
                </Button>
            </div>
            
            <div className="flex flex-1 gap-2">
               <div className="relative flex-1">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input 
                  type="text"
                  placeholder="Şehir veya Bölge"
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
            {isLoading ? "Yükleniyor..." : `${listings?.length || 0} İlan`}
          </h2>
          <Button variant="outline" size="sm" className="flex items-center gap-2">
            <Filter className="w-4 h-4" /> Detaylı Filtre
          </Button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {[1,2,3,4,5,6].map(i => <div key={i} className="h-[360px] bg-card border rounded-2xl animate-pulse" />)}
          </div>
        ) : listings?.length === 0 ? (
          <div className="text-center py-20 bg-card border rounded-2xl">
            <HomeIcon className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">İlan Bulunamadı</h3>
            <p className="text-muted-foreground">Farklı arama kriterleri deneyin.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {listings?.map((item) => (
              <Link key={item.id} href={`/emlak/${item.id}`} className="group">
                <div className="bg-card border rounded-2xl overflow-hidden hover-elevate transition-all duration-300 h-full flex flex-col">
                  
                  <div className="aspect-[4/3] relative bg-muted overflow-hidden">
                    {item.images?.[0] ? (
                      <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                        <HomeIcon className="w-12 h-12 opacity-20" />
                      </div>
                    )}
                    
                    <div className="absolute top-3 left-3 flex gap-2">
                      <div className="bg-background/95 backdrop-blur px-2.5 py-1 rounded-md text-xs font-bold shadow-sm uppercase tracking-wide">
                        {item.type === 'rent' ? 'Kiralık' : 'Satılık'}
                      </div>
                      {item.featured && (
                        <div className="bg-secondary text-secondary-foreground px-2.5 py-1 rounded-md text-xs font-bold shadow-sm uppercase tracking-wide">
                          Öne Çıkan
                        </div>
                      )}
                    </div>
                    
                    <div className="absolute bottom-3 right-3 bg-background/95 backdrop-blur px-3 py-1.5 rounded-lg font-bold text-primary shadow-sm flex items-center gap-1">
                      <Euro className="w-4 h-4" />
                      {item.price.toLocaleString()} 
                      {item.type === 'rent' ? <span className="text-xs text-muted-foreground font-normal">/ay</span> : ''}
                    </div>
                  </div>
                  
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center text-sm text-muted-foreground gap-1 mb-2">
                      <MapPin className="w-4 h-4" />
                      <span className="line-clamp-1">{item.district ? `${item.district}, ` : ''}{item.city}</span>
                    </div>
                    
                    <h3 className="font-bold text-lg mb-4 group-hover:text-primary transition-colors line-clamp-2">
                      {item.title}
                    </h3>
                    
                    <div className="grid grid-cols-2 gap-3 mt-auto pt-4 border-t">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                          <Bed className="w-4 h-4 text-foreground" />
                        </div>
                        <span className="font-medium text-foreground">{item.rooms}</span> Oda
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                          <Maximize className="w-4 h-4 text-foreground" />
                        </div>
                        <span className="font-medium text-foreground">{item.area}</span> m²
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
