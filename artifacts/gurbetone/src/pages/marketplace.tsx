import { useGetMarketplaceItems, getGetMarketplaceItemsQueryKey } from "@workspace/api-client-react";
import { useTranslation } from "@/contexts/i18n-context";
import { useState } from "react";
import { Link } from "wouter";
import { ShoppingBag, MapPin, Search, Tag, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function MarketplacePage() {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");

  const { data: items, isLoading } = useGetMarketplaceItems(
    { search, category },
    { query: { queryKey: getGetMarketplaceItemsQueryKey({ search, category }) } }
  );

  const categories = ["Elektronik", "Ev Eşyası", "Moda", "Spor", "Hobi", "Diğer"];

  return (
    <div className="min-h-screen bg-muted/20 pb-20">
      <div className="bg-card border-b">
        <div className="container mx-auto px-4 py-12">
          <h1 className="text-4xl font-bold font-display mb-4">{t("nav.marketplace")}</h1>
          <p className="text-muted-foreground max-w-2xl text-lg">
            İkinci el eşyalarınızı satın veya satılık ürünleri keşfedin.
          </p>

          <div className="mt-8 flex flex-col md:flex-row gap-4">
             <div className="relative flex-1 max-w-xl">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input 
                  type="text"
                  placeholder="Ne arıyorsunuz?"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full h-12 pl-10 pr-4 rounded-xl border bg-background focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                />
              </div>
          </div>
          
          <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            <Button variant={category === "" ? "default" : "outline"} onClick={() => setCategory("")} className="rounded-full shrink-0">
              Tümü
            </Button>
            {categories.map(c => (
              <Button key={c} variant={category === c ? "default" : "outline"} onClick={() => setCategory(c)} className="rounded-full shrink-0 bg-background">
                {c}
              </Button>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 mt-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold">
            {isLoading ? "Yükleniyor..." : `${items?.length || 0} Ürün`}
          </h2>
          <Button variant="outline" size="sm" className="flex items-center gap-2">
            <Filter className="w-4 h-4" /> Filtrele
          </Button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {[1,2,3,4,5].map(i => <div key={i} className="h-[280px] bg-card border rounded-2xl animate-pulse" />)}
          </div>
        ) : items?.length === 0 ? (
          <div className="text-center py-20 bg-card border rounded-2xl">
            <ShoppingBag className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">Ürün Bulunamadı</h3>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 lg:gap-6">
            {items?.map((item) => (
              <Link key={item.id} href={`/ikinciel/${item.id}`} className="group">
                <div className="bg-card border rounded-2xl overflow-hidden hover-elevate transition-all duration-300 h-full flex flex-col">
                  
                  <div className="aspect-square relative bg-muted">
                    {item.images?.[0] ? (
                      <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                        <ShoppingBag className="w-10 h-10 opacity-20" />
                      </div>
                    )}
                    {item.condition && (
                       <div className="absolute top-2 left-2 bg-background/90 backdrop-blur px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider text-muted-foreground shadow-sm">
                        {item.condition}
                      </div>
                    )}
                  </div>
                  
                  <div className="p-3 lg:p-4 flex-1 flex flex-col">
                    <div className="font-bold text-lg text-primary mb-1">
                      {item.price} {item.currency}
                    </div>
                    <h3 className="font-medium text-sm lg:text-base mb-2 group-hover:text-primary transition-colors line-clamp-2">
                      {item.title}
                    </h3>
                    
                    <div className="flex items-center justify-between text-xs text-muted-foreground mt-auto pt-2">
                       <span className="truncate">{item.city}</span>
                       <span className="shrink-0">{new Date(item.createdAt).toLocaleDateString()}</span>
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
