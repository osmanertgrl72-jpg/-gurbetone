import { useGetNotifications, getGetNotificationsQueryKey, useMarkAllNotificationsRead } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/auth-context";
import { useLocation, Link } from "wouter";
import { Bell, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotificationsPage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  if (!user) {
    setLocation("/giris");
    return null;
  }

  const { data: notifications, isLoading, refetch } = useGetNotifications(
    { query: { queryKey: getGetNotificationsQueryKey() } }
  );

  const markAllMutation = useMarkAllNotificationsRead();

  const handleMarkAllRead = () => {
    markAllMutation.mutate(undefined, { onSuccess: () => refetch() });
  };

  return (
    <div className="min-h-screen bg-muted/20 pb-20">
      <div className="bg-card border-b">
        <div className="container mx-auto px-4 py-12 flex items-center justify-between">
          <h1 className="text-4xl font-bold font-display flex items-center gap-3">
            <Bell className="w-8 h-8 text-primary" /> Bildirimler
          </h1>
          <Button variant="outline" onClick={handleMarkAllRead} disabled={markAllMutation.isPending || !notifications?.length}>
            <CheckCheck className="w-4 h-4 mr-2" /> Tümünü Okundu İşaretle
          </Button>
        </div>
      </div>

      <div className="container mx-auto px-4 mt-8 max-w-4xl">
        {isLoading ? (
          <div className="space-y-4">
            {[1,2,3,4].map(i => <div key={i} className="h-24 bg-card border rounded-2xl animate-pulse" />)}
          </div>
        ) : notifications?.length === 0 ? (
          <div className="text-center py-20 bg-card border rounded-2xl">
            <Bell className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-xl font-bold mb-2">Bildiriminiz Yok</h3>
          </div>
        ) : (
          <div className="space-y-4">
            {notifications?.map(n => (
              <div key={n.id} className={`bg-card border rounded-2xl p-5 flex items-start gap-4 transition-colors ${n.read ? 'opacity-70' : 'border-primary/30 shadow-sm'}`}>
                 <div className={`w-3 h-3 rounded-full mt-1.5 shrink-0 ${n.read ? 'bg-muted' : 'bg-primary animate-pulse'}`} />
                 <div className="flex-1">
                   <h4 className="font-bold text-base mb-1">{n.title}</h4>
                   <p className="text-muted-foreground text-sm leading-relaxed mb-2">{n.body}</p>
                   <div className="flex items-center justify-between">
                     <div className="text-xs text-muted-foreground">{new Date(n.createdAt).toLocaleString()}</div>
                     {n.link && (
                       <Link href={n.link} className="text-sm font-medium text-primary hover:underline">Detaya Git</Link>
                     )}
                   </div>
                 </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
