import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/contexts/auth-context";
import { useTranslation } from "@/contexts/i18n-context";
import { 
  Menu, X, Search, Bell, MessageSquare, Wallet, User as UserIcon,
  Store, Briefcase, Home as HomeIcon, Car, ShoppingBag, Baby, BookOpen, Bot
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const mainNavItems = [
  { href: "/isletmeler", icon: Store, label: "nav.businesses" },
  { href: "/isler", icon: Briefcase, label: "nav.jobs" },
  { href: "/emlak", icon: HomeIcon, label: "nav.realestate" },
  { href: "/araclar", icon: Car, label: "nav.vehicles" },
  { href: "/ikinciel", icon: ShoppingBag, label: "nav.marketplace" },
];

const secondaryNavItems = [
  { href: "/kids", icon: Baby, label: "nav.kids" },
  { href: "/rehber", icon: BookOpen, label: "nav.guide" },
  { href: "/asistan", icon: Bot, label: "nav.assistant" },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated, logout } = useAuth();
  const { t, language, setLanguage } = useTranslation();
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background">
      {/* Top Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-card/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button 
              className="md:hidden p-2 -ml-2 text-foreground"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu className="w-6 h-6" />
            </button>
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold text-xl leading-none">
                G
              </div>
              <span className="font-display font-bold text-xl tracking-tight hidden sm:inline-block">
                Gurbet<span className="text-primary">One</span>
              </span>
            </Link>
          </div>

          <div className="flex-1 max-w-xl hidden md:flex items-center">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input 
                type="search" 
                placeholder={t("home.search.placeholder")}
                className="w-full h-10 pl-10 pr-4 rounded-full bg-muted/50 border-transparent focus:bg-background focus:border-primary focus:ring-1 focus:ring-primary transition-all text-sm"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            {/* Language Switcher */}
            <div className="hidden sm:flex items-center gap-1 bg-muted/50 rounded-full p-1">
              <button 
                onClick={() => setLanguage("tr")}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${language === "tr" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}
              >
                TR
              </button>
              <button 
                onClick={() => setLanguage("de")}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${language === "de" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}
              >
                DE
              </button>
            </div>

            {isAuthenticated ? (
              <>
                <Link href="/mesajlar" className="relative p-2 text-muted-foreground hover:text-foreground transition-colors hidden sm:block">
                  <MessageSquare className="w-5 h-5" />
                </Link>
                <Link href="/bildirimler" className="relative p-2 text-muted-foreground hover:text-foreground transition-colors hidden sm:block">
                  <Bell className="w-5 h-5" />
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-primary" />
                </Link>
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="relative w-9 h-9 rounded-full overflow-hidden border-2 border-transparent hover:border-primary transition-colors focus:outline-none">
                      <Avatar className="w-full h-full">
                        <AvatarImage src={user?.avatar || undefined} />
                        <AvatarFallback className="bg-primary/10 text-primary">{user?.name?.charAt(0) || "U"}</AvatarFallback>
                      </Avatar>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">{user?.name}</p>
                        <p className="text-xs leading-none text-muted-foreground">{user?.email}</p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/profil" className="cursor-pointer w-full flex items-center">
                        <UserIcon className="w-4 h-4 mr-2" />
                        {t("action.profile")}
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/cuzdanim" className="cursor-pointer w-full flex items-center">
                        <Wallet className="w-4 h-4 mr-2" />
                        Cüzdanım
                      </Link>
                    </DropdownMenuItem>
                    {user?.role === "admin" && (
                      <DropdownMenuItem asChild>
                        <Link href="/admin" className="cursor-pointer w-full flex items-center">
                          Admin Paneli
                        </Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={logout} className="text-destructive focus:bg-destructive/10 cursor-pointer">
                      {t("action.logout")}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Button variant="ghost" asChild className="hidden sm:inline-flex">
                  <Link href="/giris">{t("action.login")}</Link>
                </Button>
                <Button asChild className="rounded-full bg-primary hover:bg-primary/90 text-white font-medium px-6">
                  <Link href="/kayit">{t("action.register")}</Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Navigation (Desktop) */}
      <nav className="hidden md:block bg-card border-b">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            <ul className="flex items-center space-x-1">
              {mainNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link 
                      href={item.href}
                      className={`flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors relative
                        ${isActive ? "text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted/50"}
                      `}
                    >
                      <Icon className="w-4 h-4" />
                      {t(item.label)}
                      {isActive && (
                        <span className="absolute bottom-0 left-0 w-full h-0.5 bg-primary rounded-t-full" />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="flex items-center space-x-2 py-2">
              {secondaryNavItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link 
                    key={item.href}
                    href={item.href}
                    className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-primary hover:bg-primary/5 rounded-full transition-colors"
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {t(item.label)}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Drawer */}
      <div 
        className={`fixed inset-y-0 left-0 w-3/4 max-w-sm bg-card border-r shadow-2xl z-50 transform transition-transform duration-300 ease-in-out md:hidden flex flex-col ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-4 border-b flex justify-between items-center bg-muted/30">
          <div className="flex items-center gap-2">
             <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold text-xl leading-none">
                G
              </div>
              <span className="font-display font-bold text-xl tracking-tight">
                Gurbet<span className="text-primary">One</span>
              </span>
          </div>
          <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 text-muted-foreground hover:text-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto py-4">
          <div className="px-3 mb-6">
             <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input 
                type="search" 
                placeholder={t("home.search.placeholder")}
                className="w-full h-10 pl-10 pr-4 rounded-xl bg-muted/50 border-transparent focus:bg-background focus:border-primary focus:ring-1 focus:ring-primary transition-all text-sm"
              />
            </div>
          </div>

          <div className="px-3 space-y-1">
            {[...mainNavItems, ...secondaryNavItems].map((item) => {
              const Icon = item.icon;
              const isActive = location.startsWith(item.href);
              return (
                <Link 
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-colors
                    ${isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"}
                  `}
                >
                  <Icon className="w-5 h-5" />
                  {t(item.label)}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="p-4 border-t bg-muted/10">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-muted-foreground">Dil Seçimi</span>
            <div className="flex items-center gap-1 bg-muted/50 rounded-lg p-1">
              <button 
                onClick={() => setLanguage("tr")}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${language === "tr" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}
              >
                TR
              </button>
              <button 
                onClick={() => setLanguage("de")}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${language === "de" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}
              >
                DE
              </button>
            </div>
          </div>
          
          {!isAuthenticated && (
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" asChild onClick={() => setIsMobileMenuOpen(false)}>
                <Link href="/giris">{t("action.login")}</Link>
              </Button>
              <Button asChild onClick={() => setIsMobileMenuOpen(false)}>
                <Link href="/kayit">{t("action.register")}</Link>
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-card border-t mt-auto">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-1">
              <Link href="/" className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold text-xl leading-none">
                  G
                </div>
                <span className="font-display font-bold text-2xl tracking-tight">
                  Gurbet<span className="text-primary">One</span>
                </span>
              </Link>
              <p className="text-sm text-muted-foreground mb-6 max-w-xs">
                {t("home.hero.subtitle")}
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4 text-foreground">Platform</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="/isletmeler" className="hover:text-primary transition-colors">{t("nav.businesses")}</Link></li>
                <li><Link href="/isler" className="hover:text-primary transition-colors">{t("nav.jobs")}</Link></li>
                <li><Link href="/emlak" className="hover:text-primary transition-colors">{t("nav.realestate")}</Link></li>
                <li><Link href="/araclar" className="hover:text-primary transition-colors">{t("nav.vehicles")}</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4 text-foreground">Keşfet</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="/ikinciel" className="hover:text-primary transition-colors">{t("nav.marketplace")}</Link></li>
                <li><Link href="/kids" className="hover:text-primary transition-colors">{t("nav.kids")}</Link></li>
                <li><Link href="/rehber" className="hover:text-primary transition-colors">{t("nav.guide")}</Link></li>
                <li><Link href="/asistan" className="hover:text-primary transition-colors">{t("nav.assistant")}</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4 text-foreground">Hakkımızda</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-primary transition-colors">Biz Kimiz?</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">İletişim</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Gizlilik Politikası</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Kullanım Şartları</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
            <p>&copy; {new Date().getFullYear()} GurbetOne. Tüm hakları saklıdır.</p>
            <div className="flex items-center gap-4">
              <span>Made with ❤️ in Germany</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
