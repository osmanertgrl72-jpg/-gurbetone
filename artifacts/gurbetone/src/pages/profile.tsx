import React from "react";
import { Link } from "wouter";
import { useAuth } from "@/contexts/auth-context";
import { 
  User as UserIcon, Settings, Heart, Bell, Shield, ChevronRight, LogOut, FileText
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function ProfilePage() {
  const { user, logout } = useAuth();

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center w-full min-h-[80vh] px-6 text-center">
        <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-6">
          <UserIcon className="w-10 h-10 text-muted-foreground" />
        </div>
        <h2 className="text-2xl font-extrabold mb-2">Profilinize Erişin</h2>
        <p className="text-muted-foreground text-sm font-medium mb-8">İlan vermek, favorilere eklemek ve mesajlaşmak için giriş yapmalısınız.</p>
        <Link href="/giris" className="w-full bg-primary text-primary-foreground h-14 rounded-2xl font-bold text-lg flex items-center justify-center shadow-lg shadow-primary/30">
          Giriş Yap / Kayıt Ol
        </Link>
      </div>
    );
  }

  const menuItems = [
    { icon: FileText, label: "İlanlarım", href: "/ilanlarim" },
    { icon: Heart, label: "Favorilerim", href: "/favoriler" },
    { icon: Bell, label: "Bildirimler", href: "/bildirimler" },
    { icon: Shield, label: "Hesap Güvenliği", href: "/ayarlar/guvenlik" },
    { icon: Settings, label: "Ayarlar", href: "/ayarlar" },
  ];

  return (
    <div className="flex flex-col w-full min-h-screen bg-muted/20 pb-10">
      <div className="bg-primary text-primary-foreground pt-12 pb-24 px-6 rounded-b-[40px] shadow-lg relative">
        <div className="flex justify-between items-start mb-6">
          <h1 className="text-2xl font-extrabold">Profil</h1>
          <Link href="/ayarlar" className="p-2 bg-primary-foreground/20 rounded-full hover:bg-primary-foreground/30 transition-colors">
            <Settings className="w-5 h-5 text-primary-foreground" />
          </Link>
        </div>
      </div>

      <div className="px-6 -mt-16 relative z-10">
        <div className="bg-background rounded-3xl p-5 shadow-sm border mb-6 flex items-center gap-4">
          <Avatar className="w-20 h-20 border-4 border-background shadow-md">
            <AvatarImage src={user.avatar || undefined} />
            <AvatarFallback className="bg-secondary text-secondary-foreground text-2xl font-bold">
              {user.name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <h2 className="text-xl font-extrabold">{user.name}</h2>
            <p className="text-sm text-muted-foreground font-medium">{user.email}</p>
            {user.verified && (
              <span className="inline-block mt-2 text-[10px] font-bold bg-blue-100 text-blue-700 px-2 py-0.5 rounded-md">Onaylı Hesap</span>
            )}
          </div>
        </div>

        <div className="bg-background rounded-3xl border shadow-sm overflow-hidden">
          {menuItems.map((item, index) => (
            <Link key={index} href={item.href} className={`flex items-center justify-between p-4 ${index !== menuItems.length - 1 ? 'border-b border-muted' : ''} active:bg-muted/50 transition-colors`}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center text-foreground">
                  <item.icon className="w-5 h-5" />
                </div>
                <span className="font-bold text-sm">{item.label}</span>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </Link>
          ))}
        </div>

        <button onClick={logout} className="w-full mt-6 bg-destructive/10 text-destructive font-bold text-base h-14 rounded-2xl flex items-center justify-center gap-2 active:scale-[0.98] transition-transform">
          <LogOut className="w-5 h-5" />
          Çıkış Yap
        </button>
      </div>
    </div>
  );
}