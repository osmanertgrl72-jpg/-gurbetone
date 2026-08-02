import { useGetMe } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/auth-context";
import { Link, useLocation } from "wouter";
import { User, Mail, MapPin, Globe, Edit3, Settings, Shield, Power } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();

  if (!user) {
    setLocation("/giris");
    return null;
  }

  return (
    <div className="min-h-screen bg-muted/20 pb-20">
      {/* Cover & Avatar */}
      <div className="h-64 bg-accent relative">
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
        <div className="container mx-auto px-4 relative h-full flex items-end pb-8">
          <div className="flex items-end gap-6 translate-y-16">
            <div className="w-32 h-32 rounded-full border-4 border-background bg-card shadow-xl overflow-hidden flex items-center justify-center relative">
              {user.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                <User className="w-16 h-16 text-muted-foreground" />
              )}
              <button className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity text-white">
                <Edit3 className="w-6 h-6" />
              </button>
            </div>
            <div className="mb-4">
              <h1 className="text-3xl font-bold text-white shadow-sm">{user.name}</h1>
              <div className="text-white/80 flex items-center gap-2 mt-1">
                <span className="capitalize px-2 py-0.5 rounded bg-white/20 text-xs font-bold">{user.role}</span>
                {user.verified && <Shield className="w-4 h-4 text-green-400" />}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 mt-24">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="md:col-span-1 space-y-6">
            <div className="bg-card border rounded-2xl p-6 shadow-sm">
              <h3 className="font-bold text-lg mb-4 pb-2 border-b">Hakkında</h3>
              <div className="space-y-4">
                <div className="flex items-start gap-3 text-muted-foreground">
                  <Mail className="w-5 h-5 shrink-0 text-primary" />
                  <span className="break-all">{user.email}</span>
                </div>
                {(user.city || user.country) && (
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <MapPin className="w-5 h-5 shrink-0 text-primary" />
                    <span>{user.city}, {user.country}</span>
                  </div>
                )}
                <div className="flex items-center gap-3 text-muted-foreground">
                  <Globe className="w-5 h-5 shrink-0 text-primary" />
                  <span>Dil: {user.language.toUpperCase()}</span>
                </div>
              </div>
              <Button variant="outline" className="w-full mt-6">Profili Düzenle</Button>
            </div>

            <div className="bg-card border rounded-2xl p-2 shadow-sm">
               <Button variant="ghost" className="w-full justify-start text-muted-foreground" asChild>
                 <Link href="/favoriler">Favorilerim</Link>
               </Button>
               <Button variant="ghost" className="w-full justify-start text-muted-foreground" asChild>
                 <Link href="/mesajlar">Mesajlarım</Link>
               </Button>
               <Button variant="ghost" className="w-full justify-start text-muted-foreground" asChild>
                 <Link href="/cuzdanim">Cüzdanım</Link>
               </Button>
               <Button variant="ghost" className="w-full justify-start text-muted-foreground" asChild>
                 <Link href="/ayarlar"><Settings className="w-4 h-4 mr-2" /> Ayarlar</Link>
               </Button>
               <div className="h-px bg-border my-2 mx-2"></div>
               <Button variant="ghost" className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10" onClick={logout}>
                 <Power className="w-4 h-4 mr-2" /> Çıkış Yap
               </Button>
            </div>
          </div>

          <div className="md:col-span-2 space-y-6">
            <div className="bg-card border rounded-2xl p-8 shadow-sm text-center">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <Edit3 className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-bold mb-2">Henüz Aktivite Yok</h3>
              <p className="text-muted-foreground mb-6">Burada paylaşımlarınız, ilanlarınız ve aktiviteleriniz görünecek.</p>
              <Button>İlan Ver</Button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
