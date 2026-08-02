import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Route, Switch, Router as WouterRouter } from 'wouter';

import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider } from "@/contexts/auth-context";
import { I18nProvider } from "@/contexts/i18n-context";
import { Layout } from "@/components/layout";

// Pages
import NotFound from '@/pages/not-found';
import Home from '@/pages/home';
import BusinessesPage from '@/pages/businesses';
import JobsPage from '@/pages/jobs';
import RealEstatePage from '@/pages/realestate';
import VehiclesPage from '@/pages/vehicles';
import MarketplacePage from '@/pages/marketplace';
import KidsPage from '@/pages/kids';
import GuidePage from '@/pages/guide';
import GuideArticlePage from '@/pages/guide-article';
import AssistantPage from '@/pages/assistant';
import ProfilePage from '@/pages/profile';
import AuthPage from '@/pages/auth';

import BusinessDetailsPage from '@/pages/business-details';
import JobDetailsPage from '@/pages/job-details';

import RealEstateDetailsPage from '@/pages/realestate-details';
import VehicleDetailsPage from '@/pages/vehicle-details';
import MarketplaceItemDetailsPage from '@/pages/marketplace-details';
import FavoritesPage from '@/pages/favorites';
import MessagesPage from '@/pages/messages';
import WalletPage from '@/pages/wallet';
import NotificationsPage from '@/pages/notifications';
import SettingsPage from '@/pages/settings';
import AdminDashboard from '@/pages/admin';
import SilaYoluPage from '@/pages/sila-yolu';
import MaasHesaplama from '@/pages/maas-hesaplama';
import PremiumPage from '@/pages/premium';
import PremiumSuccessPage from '@/pages/premium-success';
import DestekPage from '@/pages/destek';
import DestekBasariliPage from '@/pages/destek-basarili';
import DestekcilarPage from '@/pages/destekcilar';
import OdemeGecmisiPage from '@/pages/odeme-gecmisi';
import OdemeBasariliPage from '@/pages/odeme-basarili';

const queryClient = new QueryClient();

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/isletmeler" component={BusinessesPage} />
        <Route path="/isletmeler/:id" component={BusinessDetailsPage} />
        <Route path="/isler" component={JobsPage} />
        <Route path="/isler/:id" component={JobDetailsPage} />
        <Route path="/emlak" component={RealEstatePage} />
        <Route path="/emlak/:id" component={RealEstateDetailsPage} />
        <Route path="/araclar" component={VehiclesPage} />
        <Route path="/araclar/:id" component={VehicleDetailsPage} />
        <Route path="/ikinciel" component={MarketplacePage} />
        <Route path="/ikinciel/:id" component={MarketplaceItemDetailsPage} />
        <Route path="/kids" component={KidsPage} />
        <Route path="/rehber" component={GuidePage} />
        <Route path="/rehber/:categorySlug/:id" component={GuideArticlePage} />
        <Route path="/asistan" component={AssistantPage} />
        <Route path="/profil" component={ProfilePage} />
        <Route path="/favoriler" component={FavoritesPage} />
        <Route path="/mesajlar" component={MessagesPage} />
        <Route path="/cuzdanim" component={WalletPage} />
        <Route path="/bildirimler" component={NotificationsPage} />
        <Route path="/ayarlar" component={SettingsPage} />
        <Route path="/admin" component={AdminDashboard} />
        <Route path="/sila-yolu" component={SilaYoluPage} />
        <Route path="/maas" component={MaasHesaplama} />
        <Route path="/premium" component={PremiumPage} />
        <Route path="/premium/basarili" component={PremiumSuccessPage} />
        <Route path="/destek" component={DestekPage} />
        <Route path="/destek/basarili" component={DestekBasariliPage} />
        <Route path="/destekcilar" component={DestekcilarPage} />
        <Route path="/odeme-gecmisi" component={OdemeGecmisiPage} />
        <Route path="/odeme/basarili" component={OdemeBasariliPage} />
        <Route path="/giris">
           {() => <AuthPage mode="login" />}
        </Route>
        <Route path="/kayit">
           {() => <AuthPage mode="register" />}
        </Route>
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light" storageKey="gurbetone-theme">
        <AuthProvider>
          <I18nProvider>
            <TooltipProvider>
              <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
                <Router />
              </WouterRouter>
              <Toaster />
            </TooltipProvider>
          </I18nProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
