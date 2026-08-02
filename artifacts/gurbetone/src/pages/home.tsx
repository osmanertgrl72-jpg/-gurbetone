import React from "react";
import { Link } from "wouter";
import { useTranslation } from "@/contexts/i18n-context";
import { useGetDashboardSummary, getGetDashboardSummaryQueryKey } from "@workspace/api-client-react";
import { Search, MapPin, Briefcase, Store, Home as HomeIcon, Car, ArrowRight, ChevronRight, Star } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  const { t } = useTranslation();
  const { data: summary, isLoading } = useGetDashboardSummary({
    query: { queryKey: getGetDashboardSummaryQueryKey() }
  });

  return (
    <div className="flex flex-col w-full">
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 md:pt-32 md:pb-48 overflow-hidden bg-card border-b">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-secondary/5" />
          <div className="absolute right-0 top-0 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
          <div className="absolute left-0 bottom-0 w-[600px] h-[600px] bg-secondary/10 rounded-full blur-3xl translate-y-1/3 -translate-x-1/3" />
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-8">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              GurbetOne'a Hoş Geldiniz
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold font-display leading-tight mb-6">
              Almanya'daki <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-orange-500">Dijital Köy Meydanınız</span>
            </h1>
            
            <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
              {t("home.hero.subtitle")}
            </p>

            {/* Global Search Bar */}
            <div className="max-w-3xl mx-auto bg-background p-2 rounded-2xl shadow-xl shadow-primary/5 border flex flex-col md:flex-row gap-2">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input 
                  type="text" 
                  placeholder={t("home.search.placeholder")}
                  className="w-full h-14 pl-12 pr-4 bg-transparent border-none focus:outline-none focus:ring-0 text-lg"
                />
              </div>
              <div className="hidden md:block w-px bg-border my-2" />
              <div className="flex-1 relative">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input 
                  type="text" 
                  placeholder="Şehir veya Posta Kodu"
                  className="w-full h-14 pl-12 pr-4 bg-transparent border-none focus:outline-none focus:ring-0 text-lg"
                />
              </div>
              <Button size="lg" className="h-14 px-8 rounded-xl bg-primary text-white text-lg font-medium hover:bg-primary/90">
                Bul
              </Button>
            </div>

            {/* Quick Categories */}
            <div className="mt-12 flex flex-wrap justify-center gap-3">
              {[
                { icon: Store, label: "İşletmeler", href: "/isletmeler" },
                { icon: Briefcase, label: "İş İlanları", href: "/isler" },
                { icon: HomeIcon, label: "Emlak", href: "/emlak" },
                { icon: Car, label: "Araçlar", href: "/araclar" },
              ].map((cat) => {
                const Icon = cat.icon;
                return (
                  <Link key={cat.label} href={cat.href} className="flex items-center gap-2 px-4 py-2 rounded-full bg-background border hover:border-primary hover:text-primary transition-colors text-sm font-medium shadow-sm">
                    <Icon className="w-4 h-4" />
                    {cat.label}
                  </Link>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Businesses */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-3xl font-bold font-display mb-2">Öne Çıkan İşletmeler</h2>
              <p className="text-muted-foreground">Bölgenizdeki güvenilir Türk işletmeleri</p>
            </div>
            <Link href="/isletmeler" className="text-primary font-medium hover:underline flex items-center gap-1">
              Tümünü Gör <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => <div key={i} className="h-72 bg-muted/50 rounded-2xl animate-pulse" />)}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {summary?.featuredBusinesses?.slice(0, 4).map(business => (
                <Link key={business.id} href={`/isletmeler/${business.id}`} className="group block">
                  <div className="bg-card border rounded-2xl overflow-hidden hover-elevate transition-all duration-300 h-full flex flex-col">
                    <div className="aspect-[4/3] relative bg-muted overflow-hidden">
                      {business.coverImage ? (
                        <img src={business.coverImage} alt={business.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-primary/5 text-primary/20">
                          <Store className="w-12 h-12" />
                        </div>
                      )}
                      <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-md text-xs font-bold text-primary shadow-sm flex items-center gap-1">
                        <Star className="w-3 h-3 fill-primary" /> {business.rating || "Yeni"}
                      </div>
                      {business.logo && (
                        <div className="absolute -bottom-6 right-4 w-12 h-12 rounded-full border-2 border-card overflow-hidden bg-white shadow-md">
                           <img src={business.logo} alt={business.name} className="w-full h-full object-cover" />
                        </div>
                      )}
                    </div>
                    <div className="p-5 flex-1 flex flex-col">
                      <div className="text-xs font-medium text-secondary mb-1 uppercase tracking-wider">{business.category}</div>
                      <h3 className="font-bold text-lg mb-1 group-hover:text-primary transition-colors line-clamp-1">{business.name}</h3>
                      <div className="flex items-center text-sm text-muted-foreground gap-1 mt-auto pt-4">
                        <MapPin className="w-4 h-4" />
                        <span className="line-clamp-1">{business.city}, {business.country}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Latest Jobs & Real Estate Split */}
      <section className="py-20 bg-muted/30 border-y">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            
            {/* Jobs */}
            <div>
              <div className="flex items-end justify-between mb-8">
                <h2 className="text-2xl font-bold font-display flex items-center gap-2">
                  <div className="p-2 bg-primary/10 text-primary rounded-lg"><Briefcase className="w-5 h-5" /></div>
                  Son İş İlanları
                </h2>
                <Link href="/isler" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
                  Tümü
                </Link>
              </div>
              <div className="space-y-4">
                {isLoading ? (
                  [1, 2, 3].map(i => <div key={i} className="h-24 bg-card rounded-xl animate-pulse" />)
                ) : summary?.latestJobs?.slice(0, 4).map(job => (
                  <Link key={job.id} href={`/isler/${job.id}`} className="block">
                    <div className="bg-card border p-4 rounded-xl hover-elevate transition-all flex items-start gap-4">
                      <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center shrink-0 border">
                        {job.companyLogo ? (
                          <img src={job.companyLogo} alt={job.companyName || ""} className="w-full h-full object-contain rounded-lg p-1" />
                        ) : (
                          <Briefcase className="w-5 h-5 text-muted-foreground" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-base truncate">{job.title}</h4>
                        <div className="text-sm text-muted-foreground mb-2 truncate">{job.companyName}</div>
                        <div className="flex items-center gap-3 text-xs">
                          <span className="inline-flex items-center px-2 py-0.5 rounded bg-secondary/10 text-secondary-foreground font-medium">
                            {job.type}
                          </span>
                          <span className="flex items-center gap-1 text-muted-foreground">
                            <MapPin className="w-3 h-3" /> {job.city}
                          </span>
                        </div>
                      </div>
                      <div className="font-medium text-sm text-right shrink-0">
                        {job.salary || "Maaş Belirtilmemiş"}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Real Estate */}
            <div>
               <div className="flex items-end justify-between mb-8">
                <h2 className="text-2xl font-bold font-display flex items-center gap-2">
                  <div className="p-2 bg-accent/10 text-accent rounded-lg"><HomeIcon className="w-5 h-5" /></div>
                  Öne Çıkan Emlak
                </h2>
                <Link href="/emlak" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
                  Tümü
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {isLoading ? (
                  [1, 2].map(i => <div key={i} className="h-64 bg-card rounded-xl animate-pulse" />)
                ) : summary?.featuredRealEstate?.slice(0, 2).map(re => (
                  <Link key={re.id} href={`/emlak/${re.id}`} className="block group">
                    <div className="bg-card border rounded-xl overflow-hidden hover-elevate transition-all h-full">
                      <div className="aspect-[4/3] relative bg-muted">
                        {re.images?.[0] ? (
                          <img src={re.images[0]} alt={re.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-muted-foreground">Görsel Yok</div>
                        )}
                        <div className="absolute top-2 left-2 px-2 py-1 bg-background/90 backdrop-blur rounded text-xs font-bold text-foreground">
                          {re.type === 'rent' ? 'Kiralık' : 'Satılık'}
                        </div>
                      </div>
                      <div className="p-4">
                        <div className="font-bold text-lg text-primary mb-1">
                          {re.price.toLocaleString()} {re.currency}
                        </div>
                        <h4 className="font-medium text-sm line-clamp-2 mb-2">{re.title}</h4>
                        <div className="flex items-center text-xs text-muted-foreground gap-3">
                          <span>{re.rooms} Oda</span>
                          <span>{re.area} m²</span>
                          <span className="truncate">{re.city}</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-accent text-accent-foreground relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white to-transparent" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-accent-foreground/20">
            <div className="py-6 md:py-0">
              <div className="text-4xl md:text-6xl font-bold font-display mb-2">{summary?.stats.totalUsers || "10K+"}</div>
              <div className="text-accent-foreground/80 font-medium">Aktif Gurbetçi</div>
            </div>
            <div className="py-6 md:py-0">
              <div className="text-4xl md:text-6xl font-bold font-display mb-2">{summary?.stats.totalBusinesses || "2.5K+"}</div>
              <div className="text-accent-foreground/80 font-medium">Kayıtlı İşletme</div>
            </div>
            <div className="py-6 md:py-0">
              <div className="text-4xl md:text-6xl font-bold font-display mb-2">{summary?.stats.totalJobs || "500+"}</div>
              <div className="text-accent-foreground/80 font-medium">Açık İş İlanı</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
