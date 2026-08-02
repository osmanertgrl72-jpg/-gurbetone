import { useGetAdminStats, getGetAdminStatsQueryKey, useGetRecentActivity, getGetRecentActivityQueryKey } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/auth-context";
import { useLocation } from "wouter";
import { Users, Store, Briefcase, LayoutDashboard, Activity, AlertTriangle, ArrowRight } from "lucide-react";

export default function AdminDashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  if (!user || user.role !== 'admin') {
    setLocation("/");
    return null;
  }

  const { data: stats, isLoading: isStatsLoading } = useGetAdminStats(
    { query: { queryKey: getGetAdminStatsQueryKey() } }
  );

  const { data: activities, isLoading: isActLoading } = useGetRecentActivity(
    { query: { queryKey: getGetRecentActivityQueryKey() } }
  );

  return (
    <div className="min-h-screen bg-muted/10 pb-20 flex">
      {/* Admin Sidebar */}
      <div className="w-64 bg-card border-r hidden md:block shrink-0">
        <div className="p-6">
          <h2 className="text-xl font-bold font-display text-primary mb-8">Admin Panel</h2>
          <nav className="space-y-2">
            <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-primary/10 text-primary font-medium">
              <LayoutDashboard className="w-5 h-5" /> Dashboard
            </a>
            <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-xl text-muted-foreground hover:bg-muted transition-colors font-medium">
              <Users className="w-5 h-5" /> Kullanıcılar
            </a>
            <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-xl text-muted-foreground hover:bg-muted transition-colors font-medium">
              <Store className="w-5 h-5" /> İşletmeler
            </a>
            <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-xl text-muted-foreground hover:bg-muted transition-colors font-medium">
              <AlertTriangle className="w-5 h-5" /> Şikayetler
            </a>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6 lg:p-10 overflow-x-hidden">
        <h1 className="text-3xl font-bold font-display mb-8">Genel Bakış</h1>

        {isStatsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            {[1,2,3,4].map(i => <div key={i} className="h-32 bg-card border rounded-2xl animate-pulse" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            <div className="bg-card border rounded-2xl p-6 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center"><Users className="w-6 h-6" /></div>
              </div>
              <div className="text-3xl font-bold mb-1">{stats?.totalUsers}</div>
              <div className="text-sm font-medium text-muted-foreground">Toplam Kullanıcı</div>
            </div>
            
            <div className="bg-card border rounded-2xl p-6 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 rounded-full bg-green-500/10 text-green-500 flex items-center justify-center"><Store className="w-6 h-6" /></div>
              </div>
              <div className="text-3xl font-bold mb-1">{stats?.totalBusinesses}</div>
              <div className="text-sm font-medium text-muted-foreground">İşletmeler</div>
            </div>

             <div className="bg-card border rounded-2xl p-6 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 rounded-full bg-orange-500/10 text-orange-500 flex items-center justify-center"><Briefcase className="w-6 h-6" /></div>
              </div>
              <div className="text-3xl font-bold mb-1">{stats?.totalJobs}</div>
              <div className="text-sm font-medium text-muted-foreground">İş İlanları</div>
            </div>

            <div className="bg-card border rounded-2xl p-6 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 rounded-full bg-purple-500/10 text-purple-500 flex items-center justify-center"><Activity className="w-6 h-6" /></div>
              </div>
              <div className="text-3xl font-bold mb-1">{stats?.activeUsers}</div>
              <div className="text-sm font-medium text-muted-foreground">Aktif (Son 7 Gün)</div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           <div className="lg:col-span-2">
              <div className="bg-card border rounded-2xl p-6 shadow-sm">
                <h2 className="text-xl font-bold mb-6 flex items-center gap-2 font-display">
                  <Activity className="w-5 h-5 text-primary" /> Son Aktiviteler
                </h2>
                {isActLoading ? (
                   <div className="space-y-4">
                    {[1,2,3,4].map(i => <div key={i} className="h-16 bg-muted rounded-xl animate-pulse" />)}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {activities?.map(act => (
                      <div key={act.id} className="flex items-center gap-4 p-4 rounded-xl hover:bg-muted/50 transition-colors border">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0 font-bold">
                           {act.userName?.charAt(0) || "U"}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium line-clamp-1">{act.description}</p>
                          <p className="text-xs text-muted-foreground">{new Date(act.createdAt).toLocaleString()}</p>
                        </div>
                        <button className="p-2 text-muted-foreground hover:text-primary transition-colors shrink-0">
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
           </div>
           
           <div className="lg:col-span-1">
              <div className="bg-card border rounded-2xl p-6 shadow-sm sticky top-6">
                <h2 className="text-xl font-bold mb-6 font-display">Hızlı İşlemler</h2>
                <div className="space-y-3">
                  <button className="w-full bg-muted/50 hover:bg-muted p-4 rounded-xl text-left font-medium transition-colors border">
                    Yeni İşletme Onayla (3 Bekleyen)
                  </button>
                  <button className="w-full bg-muted/50 hover:bg-muted p-4 rounded-xl text-left font-medium transition-colors border">
                    Şikayet İncele (1 Yeni)
                  </button>
                  <button className="w-full bg-muted/50 hover:bg-muted p-4 rounded-xl text-left font-medium transition-colors border">
                    Toplu Bildirim Gönder
                  </button>
                  <button className="w-full bg-muted/50 hover:bg-muted p-4 rounded-xl text-left font-medium transition-colors border">
                    Platform Ayarları
                  </button>
                </div>
              </div>
           </div>
        </div>

      </div>
    </div>
  );
}
