import React from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/contexts/auth-context";
import { useTranslation } from "@/contexts/i18n-context";
import { useTheme } from "@/components/theme-provider";
import { 
  Home, Search, PlusCircle, MessageSquare, User as UserIcon, 
  Moon, Sun, Bell
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const { language, setLanguage } = useTranslation();
  const { theme, setTheme } = useTheme();
  const [location] = useLocation();

  return (
    <div className="min-h-[100dvh] flex flex-col items-center bg-muted/30 font-sans">
      <div className="w-full max-w-[480px] min-h-[100dvh] bg-background flex flex-col relative shadow-2xl overflow-x-hidden">
        {/* Top Header */}
        <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-xl px-5 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-bold text-xl shadow-md group-hover:bg-primary/90 transition-colors">
              G
            </div>
            <span className="font-bold text-xl tracking-tight text-foreground">
              Gurbet<span className="text-secondary">One</span>
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setLanguage(language === "tr" ? "de" : "tr")} 
              className="text-xs font-bold bg-muted text-foreground px-2.5 py-1.5 rounded-lg hover:bg-muted/80 transition-colors"
            >
              {language.toUpperCase()}
            </button>
            <button 
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")} 
              className="p-2 bg-muted rounded-full text-foreground hover:bg-muted/80 transition-colors"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            {isAuthenticated ? (
              <Link href="/bildirimler" className="p-2 relative text-foreground hover:bg-muted rounded-full transition-colors">
                <Bell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-destructive rounded-full border-2 border-background" />
              </Link>
            ) : (
              <Link href="/giris" className="text-sm font-bold text-primary ml-1 hover:underline">Giriş</Link>
            )}
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 pb-24 animate-in fade-in duration-500">
          {children}
        </main>

        {/* Bottom Navigation */}
        <nav className="fixed bottom-0 w-full max-w-[480px] bg-background/95 backdrop-blur-xl border-t px-6 py-2.5 flex items-center justify-between z-50 rounded-t-3xl shadow-[0_-4px_20px_-10px_rgba(0,0,0,0.1)]">
          <NavButton href="/" icon={Home} label="Ana Sayfa" isActive={location === "/"} />
          <NavButton href="/isletmeler" icon={Search} label="Keşfet" isActive={location.startsWith("/isletmeler")} />
          
          <Link href="/ikinciel/yeni" className="flex flex-col items-center justify-center gap-1 -mt-6">
            <div className="w-14 h-14 bg-primary rounded-full flex items-center justify-center shadow-lg shadow-primary/30 text-primary-foreground hover:scale-105 hover:bg-primary/90 transition-all">
              <PlusCircle className="w-7 h-7" />
            </div>
            <span className="text-[10px] font-bold text-foreground/80 mt-1">İlan Ver</span>
          </Link>

          <NavButton href="/mesajlar" icon={MessageSquare} label="Mesajlar" isActive={location.startsWith("/mesajlar")} />
          <NavButton href="/profil" icon={UserIcon} label="Profil" isActive={location.startsWith("/profil") || location.startsWith("/giris")} />
        </nav>
      </div>
    </div>
  );
}

function NavButton({ href, icon: Icon, label, isActive }: { href: string, icon: any, label: string, isActive: boolean }) {
  return (
    <Link href={href} className={`flex flex-col items-center gap-1.5 p-1 ${isActive ? "text-primary" : "text-muted-foreground hover:text-foreground transition-colors"}`}>
      <div className={`relative ${isActive ? "bg-primary/10 p-1.5 rounded-xl" : "p-1.5"}`}>
        <Icon className={`w-6 h-6 ${isActive ? "fill-primary/20" : ""}`} />
      </div>
      <span className="text-[10px] font-bold">{label}</span>
    </Link>
  );
}
