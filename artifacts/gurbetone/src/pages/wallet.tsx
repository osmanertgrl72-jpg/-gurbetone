import { useGetWallet, getGetWalletQueryKey, useGetWalletTransactions, getGetWalletTransactionsQueryKey } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/auth-context";
import { useLocation } from "wouter";
import { Wallet, Plus, ArrowDownRight, ArrowUpRight, Clock, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function WalletPage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  if (!user) {
    setLocation("/giris");
    return null;
  }

  const { data: wallet, isLoading: isWalletLoading } = useGetWallet(
    { query: { queryKey: getGetWalletQueryKey() } }
  );

  const { data: transactions, isLoading: isTxLoading } = useGetWalletTransactions(
    { query: { queryKey: getGetWalletTransactionsQueryKey() } }
  );

  return (
    <div className="min-h-screen bg-muted/20 pb-20">
      <div className="bg-accent border-b text-accent-foreground relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
        <div className="container mx-auto px-4 py-16 relative z-10">
          <div className="flex flex-col md:flex-row gap-8 items-start md:items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold font-display mb-2 flex items-center gap-3">
                <Wallet className="w-8 h-8 opacity-80" /> Cüzdanım
              </h1>
              <p className="text-accent-foreground/80">Platform içi ödemeleriniz için güvenli cüzdan.</p>
            </div>

            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-6 min-w-[300px]">
              <div className="text-sm font-medium text-accent-foreground/70 uppercase tracking-wider mb-2">Mevcut Bakiye</div>
              <div className="text-5xl font-bold font-display mb-6">
                {isWalletLoading ? "..." : `${wallet?.balance.toLocaleString() || 0} ${wallet?.currency || "EUR"}`}
              </div>
              <Button className="w-full h-12 rounded-xl bg-white text-accent hover:bg-white/90 font-bold text-base">
                <Plus className="w-5 h-5 mr-2" /> Bakiye Yükle
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 mt-12">
        <h2 className="text-2xl font-bold font-display mb-6">Son İşlemler</h2>
        
        {isTxLoading ? (
           <div className="space-y-4">
            {[1,2,3,4].map(i => <div key={i} className="h-20 bg-card border rounded-2xl animate-pulse" />)}
          </div>
        ) : transactions?.length === 0 ? (
          <div className="text-center py-16 bg-card border rounded-2xl">
            <RefreshCw className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-bold mb-2">Henüz İşlem Yok</h3>
            <p className="text-muted-foreground">Cüzdanınıza bakiye yükleyerek hemen kullanmaya başlayabilirsiniz.</p>
          </div>
        ) : (
          <div className="bg-card border rounded-2xl overflow-hidden">
            {transactions?.map((tx, index) => {
              const isIncome = tx.type === 'topup' || tx.type === 'refund' || tx.type === 'reward';
              const Icon = isIncome ? ArrowDownRight : ArrowUpRight;
              return (
                <div key={tx.id} className={`p-4 md:p-6 flex items-center justify-between gap-4 ${index !== transactions.length - 1 ? 'border-b' : ''}`}>
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${isIncome ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="font-bold text-base">{tx.description}</div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                        <Clock className="w-3.5 h-3.5" />
                        {new Date(tx.createdAt).toLocaleDateString('tr-TR', { hour: '2-digit', minute:'2-digit' })}
                        <span className="capitalize text-xs font-medium px-2 py-0.5 rounded bg-muted">
                          {tx.status}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className={`font-bold text-xl ${isIncome ? 'text-green-500' : 'text-red-500'}`}>
                    {isIncome ? '+' : '-'}{tx.amount} {tx.currency}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  );
}
