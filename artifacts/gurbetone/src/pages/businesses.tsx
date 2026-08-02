import { useGetBusinesses, getGetBusinessesQueryKey, Business } from "@workspace/api-client-react";
import { useTranslation } from "@/contexts/i18n-context";
import { useState } from "react";
import { Link } from "wouter";
import { Search, MapPin, Star, Filter, Store, Phone, Globe, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function BusinessesPage() {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [city, setCity] = useState("");

  const { data: businesses, isLoading } = useGetBusinesses(
    { search, category, city },
    { query: { queryKey: getGetBusinessesQueryKey({ search, category, city }) } }
  );

  const categories = [
    "Restoran", "Market", "Kuaför", "Avukat", "Doktor", "Tamirci", "Tesisatçı", "Muhasebe"
  ];

  return (
    <div className="min-h-screen bg-muted/20 pb-20">
      {/* Header */}
      <div className="bg-card border-b">
        <div className="container mx-auto px-4 py-12">
          <h1 className="text-4xl font-bold font-display mb-4">{t("nav.businesses")}</h1>
          <p className="text-muted-foreground max-w-2xl text-lg">
            Almanya'daki Türk işletmelerini, restoranları, doktorları ve servis sağlayıcıları keşfedin.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input 
                type="text"
                placeholder="İşletme adı veya hizmet ara..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-12 pl-10 pr-4 rounded-xl border bg-background focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              />
            </div>
            <div className="relative flex-1 sm:max-w-xs">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input 
                type="text"
                placeholder="Şehir (örn: Berlin)"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full h-12 pl-10 pr-4 rounded-xl border bg-background focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              />
            </div>
            <Button className="h-12 px-8 rounded-xl font-medium" onClick={() => {}}>Ara</Button>
          </div>

          {/* Categories */}
          <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            <Button 
              variant={category === "" ? "default" : "outline"} 
              onClick={() => setCategory("")}
              className="rounded-full shrink-0"
            >
              Tümü
            </Button>
            {categories.map(c => (
              <Button 
                key={c}
                variant={category === c ? "default" : "outline"} 
                onClick={() => setCategory(c)}
                className="rounded-full shrink-0 bg-background"
              >
                {c}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 mt-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold">
            {isLoading ? "Yükleniyor..." : `${businesses?.length || 0} İşletme Bulundu`}
          </h2>
          <Button variant="outline" size="sm" className="flex items-center gap-2">
            <Filter className="w-4 h-4" /> Sırala
          </Button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1,2,3,4,5,6].map(i => <div key={i} className="h-[300px] bg-card border rounded-2xl animate-pulse" />)}
          </div>
        ) : businesses?.length === 0 ? (
          <div className="text-center py-20 bg-card border rounded-2xl">
            <Store className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">İşletme Bulunamadı</h3>
            <p className="text-muted-foreground">Farklı arama kriterleri deneyin.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {businesses?.map((business) => (
              <Link key={business.id} href={`/isletmeler/${business.id}`} className="group">
                <div className="bg-card border rounded-2xl overflow-hidden hover-elevate transition-all duration-300 h-full flex flex-col relative">
                  {business.featured && (
                    <div className="absolute top-4 right-4 z-10 bg-secondary text-secondary-foreground text-xs font-bold px-2 py-1 rounded shadow-sm">
                      ÖNE ÇIKAN
                    </div>
                  )}
                  
                  <div className="h-40 bg-muted relative overflow-hidden">
                    {business.coverImage ? (
                      <img src={business.coverImage} alt={business.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-primary/5 text-primary/20">
                        <Store className="w-12 h-12" />
                      </div>
                    )}
                  </div>
                  
                  <div className="p-5 flex-1 flex flex-col relative pt-8">
                    {/* Logo overlapping the cover */}
                    <div className="absolute -top-10 left-5 w-16 h-16 bg-card rounded-xl border-4 border-card shadow-md overflow-hidden flex items-center justify-center">
                      {business.logo ? (
                        <img src={business.logo} alt={business.name} className="w-full h-full object-cover" />
                      ) : (
                        <Store className="w-8 h-8 text-muted-foreground" />
                      )}
                    </div>

                    <div className="flex justify-between items-start mb-2">
                      <div className="text-sm font-medium text-primary uppercase tracking-wider">{business.category}</div>
                      {business.rating && (
                        <div className="flex items-center gap-1 text-sm font-bold">
                          <Star className="w-4 h-4 fill-secondary text-secondary" />
                          {business.rating} <span className="text-muted-foreground font-normal text-xs">({business.reviewCount})</span>
                        </div>
                      )}
                    </div>
                    
                    <h3 className="font-bold text-xl mb-2 group-hover:text-primary transition-colors line-clamp-1">{business.name}</h3>
                    
                    <div className="space-y-2 mt-auto text-sm text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 shrink-0" />
                        <span className="line-clamp-1">{business.address || `${business.city}, ${business.country}`}</span>
                      </div>
                      {business.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4 shrink-0" />
                          <span>{business.phone}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="px-5 py-4 border-t bg-muted/10 flex justify-between items-center mt-auto">
                    <span className="text-sm font-medium text-primary">Profili İncele</span>
                    <ChevronRight className="w-4 h-4 text-primary" />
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
