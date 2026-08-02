import React from "react";
import { Link } from "wouter";
import { useTranslation } from "@/contexts/i18n-context";
import { useGetDashboardSummary } from "@workspace/api-client-react";
import { 
  Search, Store, Briefcase, Home as HomeIcon, Car, ShoppingBag, 
  Baby, BookOpen, Bot, Star, MapPin, ChevronRight, Euro, Navigation, Clock
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const RECENT_LISTINGS = [
  { id:1, title:'Fırın Ustası Aranıyor',        sub:'Bäckerei Schmidt · München',  time:'2 sa', icon: Briefcase,  color:'bg-amber-100 text-amber-600',  href:'/isler'       },
  { id:2, title:'VW Golf 2020 · 45.000 km',     sub:'18.500 € · Hamburg',          time:'3 sa', icon: Car,        color:'bg-rose-100 text-rose-600',    href:'/araclar'     },
  { id:3, title:'3 Odalı Daire Kiralık',        sub:'1.450 €/ay · Frankfurt',      time:'5 sa', icon: HomeIcon,   color:'bg-emerald-100 text-emerald-600', href:'/emlak'    },
  { id:4, title:'iPhone 14 Pro Max 256 GB',     sub:'850 € · Berlin',              time:'7 sa', icon: ShoppingBag,color:'bg-purple-100 text-purple-600', href:'/ikinciel'   },
  { id:5, title:'Türk Berber Salonu',           sub:'Köln · Yeni Açıldı',          time:'1 gün',icon: Store,      color:'bg-blue-100 text-blue-600',    href:'/isletmeler'  },
  { id:6, title:'Yazılımcı Arayan Şirket',      sub:'Berlin · Remote + Hybrid',    time:'1 gün',icon: Briefcase,  color:'bg-amber-100 text-amber-600',  href:'/isler'       },
];

const CATEGORIES = [
  { id: 'sila-yolu', emoji: '🛣️', color: 'bg-blue-600 text-white', label: 'Sıla Yolu', href: '/sila-yolu', featured: true },
  { id: 'maas', emoji: '💶', color: 'bg-amber-500 text-white', label: 'Maaş & Vergi', href: '/maas', featured: true },
  { id: 'kids', icon: Baby, color: 'bg-pink-500 text-white', label: 'GurbetKids', href: '/kids', featured: true },
  { id: 'isletmeler', icon: Store, color: 'bg-blue-100 text-blue-600', label: 'İşletmeler', href: '/isletmeler' },
  { id: 'isler', icon: Briefcase, color: 'bg-amber-100 text-amber-600', label: 'İş İlanları', href: '/isler' },
  { id: 'emlak', icon: HomeIcon, color: 'bg-emerald-100 text-emerald-600', label: 'Emlak', href: '/emlak' },
  { id: 'araclar', icon: Car, color: 'bg-rose-100 text-rose-600', label: 'Araçlar', href: '/araclar' },
  { id: 'ikinciel', icon: ShoppingBag, color: 'bg-purple-100 text-purple-600', label: 'İkinci El', href: '/ikinciel' },
  { id: 'rehber', icon: BookOpen, color: 'bg-indigo-100 text-indigo-600', label: 'Rehber', href: '/rehber' },
  { id: 'asistan', icon: Bot, color: 'bg-sky-100 text-sky-600', label: 'Asistan', href: '/asistan' },
];

export default function Home() {
  const { t } = useTranslation();
  const { data: dashboard, isLoading } = useGetDashboardSummary();

  return (
    <div className="flex flex-col w-full">
      {/* Hero Section */}
      <div className="bg-primary pt-8 pb-12 px-6 rounded-b-[40px] text-primary-foreground shadow-lg">
        <h1 className="text-3xl font-extrabold mb-2 leading-tight">
          Almanya'da Yeni <br/><span className="text-secondary">Bir Başlangıç.</span>
        </h1>
        <p className="text-primary-foreground/80 text-sm font-medium mb-6">Ne arıyorsun? İş, ev, usta veya ikinci el...</p>
        
        <div className="relative group">
          <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none">
            <Search className="w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
          </div>
          <input
            type="text"
            placeholder="Berlin'de ev, Münih'te iş, usta ara..."
            className="w-full bg-background text-foreground h-16 pl-14 pr-16 rounded-2xl shadow-2xl focus:outline-none focus:ring-2 focus:ring-secondary/60 text-base font-medium placeholder:text-muted-foreground/60"
          />
          <div className="absolute inset-y-0 right-3 flex items-center">
            <button className="bg-primary hover:bg-primary/90 transition-colors text-primary-foreground h-10 w-10 rounded-xl flex items-center justify-center shadow-md">
              <Search className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Categories */}
      <div className="mt-8 px-6">
        <h2 className="text-lg font-bold mb-4">Kategoriler</h2>
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide -mx-6 px-6 snap-x">
          {CATEGORIES.map(cat => {
            const IconComp = (cat as any).icon;
            const emoji = (cat as any).emoji;
            return (
              <Link key={cat.id} href={cat.href} className="snap-start shrink-0 flex flex-col items-center gap-2 group">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${cat.color} shadow-sm group-hover:scale-105 transition-transform duration-300 relative`}>
                  {emoji
                    ? <span className="text-2xl">{emoji}</span>
                    : IconComp ? <IconComp className="w-7 h-7" /> : null
                  }
                  {(cat as any).featured && (
                    <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-secondary border-2 border-background shadow-sm" />
                  )}
                </div>
                <span className="text-[11px] font-bold text-foreground/80 text-center leading-tight">{cat.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Content Skeleton or Actual */}
      {isLoading ? (
        <div className="px-6 mt-4 space-y-8">
          {[1,2,3].map(i => (
            <div key={i} className="space-y-3">
              <div className="w-32 h-5 bg-muted animate-pulse rounded-full"></div>
              <div className="w-full h-40 bg-muted animate-pulse rounded-2xl"></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-10 mt-4 pb-8">
          
          {/* Featured Businesses */}
          {dashboard?.featuredBusinesses && dashboard.featuredBusinesses.length > 0 && (
            <section className="px-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold">Öne Çıkan İşletmeler</h2>
                <Link href="/isletmeler" className="text-sm font-bold text-primary flex items-center">
                  Tümü <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
              <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide -mx-6 px-6 snap-x">
                {dashboard.featuredBusinesses.map(biz => (
                  <Link key={biz.id} href={`/isletmeler/${biz.id}`} className="snap-start shrink-0 w-[240px] bg-card border rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow group">
                    <div className="flex gap-3 mb-3">
                      <div className="w-12 h-12 bg-muted rounded-xl overflow-hidden shrink-0">
                        {biz.logo ? <img src={biz.logo} alt={biz.name} className="w-full h-full object-cover" /> : <Store className="w-6 h-6 m-3 text-muted-foreground" />}
                      </div>
                      <div>
                        <h3 className="font-bold text-sm line-clamp-1 group-hover:text-primary transition-colors">{biz.name}</h3>
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3" /> {biz.city}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-2 pt-3 border-t border-muted">
                      <span className="text-[10px] font-bold bg-muted px-2 py-1 rounded-md text-foreground/70">{biz.category}</span>
                      {biz.rating && (
                        <div className="flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 fill-secondary text-secondary" />
                          <span className="text-xs font-bold">{biz.rating}</span>
                        </div>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Featured Real Estate */}
          {dashboard?.featuredRealEstate && dashboard.featuredRealEstate.length > 0 && (
            <section className="px-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold">Öne Çıkan Emlak</h2>
                <Link href="/emlak" className="text-sm font-bold text-primary flex items-center">
                  Tümü <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
              <div className="space-y-4">
                {dashboard.featuredRealEstate.slice(0, 3).map(estate => (
                  <Link key={estate.id} href={`/emlak/${estate.id}`} className="block bg-card border rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-shadow group">
                    <div className="h-48 bg-muted relative">
                      {estate.images && estate.images[0] ? (
                        <img src={estate.images[0]} alt={estate.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <HomeIcon className="w-12 h-12 absolute inset-0 m-auto text-muted-foreground/30" />
                      )}
                      <div className="absolute top-3 left-3 bg-secondary text-secondary-foreground text-xs font-bold px-3 py-1.5 rounded-lg shadow-sm">
                        {estate.type === 'rent' ? 'Kiralık' : 'Satılık'}
                      </div>
                      <div className="absolute bottom-3 right-3 bg-background/90 backdrop-blur text-foreground font-extrabold px-3 py-1.5 rounded-xl shadow-sm flex items-center gap-1">
                        {estate.price.toLocaleString()} {estate.currency === 'EUR' ? '€' : estate.currency}
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="font-bold text-base line-clamp-1 mb-1 group-hover:text-primary transition-colors">{estate.title}</h3>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground font-medium">
                        <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {estate.city}</span>
                        <span>•</span>
                        <span>{estate.rooms} Odalı</span>
                        <span>•</span>
                        <span>{estate.area} m²</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Featured Jobs */}
          {dashboard?.latestJobs && dashboard.latestJobs.length > 0 && (
            <section className="px-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold">Son İş İlanları</h2>
                <Link href="/isler" className="text-sm font-bold text-primary flex items-center">
                  Tümü <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
              <div className="space-y-3">
                {dashboard.latestJobs.slice(0, 4).map(job => (
                  <Link key={job.id} href={`/isler/${job.id}`} className="flex items-start gap-4 p-4 bg-card border rounded-2xl shadow-sm hover:shadow-md transition-shadow group">
                    <div className="w-12 h-12 bg-primary/5 rounded-xl flex items-center justify-center shrink-0">
                      {job.companyLogo ? (
                        <img src={job.companyLogo} alt={job.companyName || ''} className="w-8 h-8 object-contain" />
                      ) : (
                        <Briefcase className="w-6 h-6 text-primary" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-sm line-clamp-1 group-hover:text-primary transition-colors">{job.title}</h3>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-1 font-medium">{job.companyName}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-[10px] font-bold bg-muted px-2 py-1 rounded-md text-foreground/70">{job.city}</span>
                        <span className="text-[10px] font-bold bg-green-100 text-green-700 px-2 py-1 rounded-md">{job.type}</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Destek Ol Banner */}
          <section className="px-6 pb-2">
            <Link href="/destek"
              className="flex items-center gap-3.5 p-4 rounded-2xl shadow-md overflow-hidden relative group"
              style={{background:"linear-gradient(135deg,#7f1d1d,#be123c)"}}>
              <div className="absolute inset-0 opacity-5" style={{backgroundImage:"radial-gradient(circle at 1px 1px, white 1px, transparent 0)",backgroundSize:"20px 20px"}}/>
              <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <span className="text-xl">❤️</span>
              </div>
              <div className="flex-1 relative">
                <p className="font-extrabold text-white text-sm">GurbetOne'a Destek Ol</p>
                <p className="text-white/60 text-[11px]">Topluluğumuzun büyümesine katkı sağla</p>
              </div>
              <div className="shrink-0 relative">
                <span className="text-xs font-extrabold text-white/90 bg-white/20 px-3 py-1.5 rounded-xl">€5'den başlar</span>
              </div>
            </Link>
          </section>

          {/* Premium Banner */}
          <section className="px-6 pb-2">
            <Link href="/premium"
              className="flex items-center gap-3.5 p-4 rounded-2xl shadow-md overflow-hidden relative group"
              style={{background:"linear-gradient(135deg,#0A1628,#1B3A7A)"}}>
              <div className="absolute inset-0 opacity-5" style={{backgroundImage:"radial-gradient(circle at 1px 1px, white 1px, transparent 0)",backgroundSize:"20px 20px"}}/>
              <div className="w-10 h-10 rounded-xl bg-secondary/20 flex items-center justify-center shrink-0">
                <Star className="w-5 h-5 text-secondary fill-secondary"/>
              </div>
              <div className="flex-1 relative">
                <p className="font-extrabold text-white text-sm">GurbetOne Premium</p>
                <p className="text-white/60 text-[11px]">AI analiz · Sınırsız hesaplama · Reklamsız</p>
              </div>
              <div className="shrink-0 relative">
                <span className="text-xs font-extrabold text-amber-900 bg-secondary px-3 py-1.5 rounded-xl">€4,99/ay</span>
              </div>
            </Link>
          </section>

          {/* Son Eklenen İlanlar */}
          <section className="px-6 pb-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">Son Eklenen İlanlar</h2>
              <span className="text-xs font-bold text-muted-foreground">Tümü</span>
            </div>
            <div className="space-y-2.5">
              {RECENT_LISTINGS.map(item => {
                const Icon = item.icon;
                return (
                  <Link key={item.id} href={item.href}
                    className="flex items-center gap-3.5 p-3.5 bg-card border rounded-2xl shadow-sm hover:shadow-md transition-shadow group">
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${item.color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm line-clamp-1 group-hover:text-primary transition-colors">{item.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{item.sub}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        <span>{item.time}</span>
                      </div>
                      <span className="text-[9px] font-extrabold bg-secondary/15 text-secondary px-1.5 py-0.5 rounded-full">YENİ</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

        </div>
      )}
    </div>
  );
}