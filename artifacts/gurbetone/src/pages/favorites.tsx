import { useGetFavorites, getGetFavoritesQueryKey, useRemoveFavorite } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/auth-context";
import { useLocation, Link } from "wouter";
import { Heart, Trash2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function FavoritesPage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  if (!user) {
    setLocation("/giris");
    return null;
  }

  const { data: favorites, isLoading, refetch } = useGetFavorites(
    { query: { queryKey: getGetFavoritesQueryKey() } }
  );

  const removeMutation = useRemoveFavorite();

  const handleRemove = (id: number) => {
    removeMutation.mutate(
      { id },
      { onSuccess: () => refetch() }
    );
  };

  const getLink = (type: string, id: number) => {
    switch (type) {
      case 'business': return `/isletmeler/${id}`;
      case 'job': return `/isler/${id}`;
      case 'realestate': return `/emlak/${id}`;
      case 'vehicle': return `/araclar/${id}`;
      case 'marketplace': return `/ikinciel/${id}`;
      default: return "/";
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'business': return "İşletme";
      case 'job': return "İş İlanı";
      case 'realestate': return "Emlak";
      case 'vehicle': return "Araç";
      case 'marketplace': return "İkinci El";
      default: return type;
    }
  };

  return (
    <div className="min-h-screen bg-muted/20 pb-20">
      <div className="bg-card border-b">
        <div className="container mx-auto px-4 py-12">
          <h1 className="text-4xl font-bold font-display flex items-center gap-3">
            <Heart className="w-8 h-8 text-primary fill-primary" /> Favorilerim
          </h1>
        </div>
      </div>

      <div className="container mx-auto px-4 mt-8">
        {isLoading ? (
          <div className="space-y-4">
            {[1,2,3].map(i => <div key={i} className="h-24 bg-card border rounded-2xl animate-pulse" />)}
          </div>
        ) : favorites?.length === 0 ? (
          <div className="text-center py-20 bg-card border rounded-2xl">
            <Heart className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">Favori İlanınız Yok</h3>
            <p className="text-muted-foreground">İlgilendiğiniz ilanları favorilerinize ekleyerek buradan takip edebilirsiniz.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {favorites?.map(fav => (
              <div key={fav.id} className="bg-card border rounded-2xl p-4 flex items-center justify-between gap-4">
                 <div>
                   <div className="text-xs font-bold text-primary mb-1 uppercase tracking-wider">
                     {getTypeLabel(fav.itemType)}
                   </div>
                   <div className="font-semibold">İlan #{fav.itemId}</div>
                   <div className="text-xs text-muted-foreground mt-1">Eklenme: {new Date(fav.createdAt).toLocaleDateString()}</div>
                 </div>
                 <div className="flex gap-2">
                   <Button variant="outline" size="icon" asChild>
                     <Link href={getLink(fav.itemType, fav.itemId)}><ExternalLink className="w-4 h-4" /></Link>
                   </Button>
                   <Button variant="destructive" size="icon" onClick={() => handleRemove(fav.id)} disabled={removeMutation.isPending}>
                     <Trash2 className="w-4 h-4" />
                   </Button>
                 </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
