import React, { useState, useEffect, useCallback } from "react";
import { Link } from "wouter";
import {
  ChevronLeft, MapPin, Clock, Fuel, AlertTriangle, Phone,
  CheckSquare, Square, Heart, Share2, Bell, CloudSun, Sun,
  Cloud, CloudRain, Navigation, Star, ThumbsUp, Camera,
  Download, Wifi, WifiOff, Car, Users, Info, ChevronRight,
  RefreshCw, Flag
} from "lucide-react";
import {
  ROUTE_STOPS, TOTAL_DISTANCE, TOTAL_DURATION_MIN, TOTAL_DURATION_MAX,
  VEHICLE_CHECKLIST, FAMILY_TIPS, USER_REPORTS, TRAFFIC_ALERTS,
  VIGNETTE_COSTS, ESTIMATED_TRIP_COSTS
} from "@/data/sila-yolu";

type TabId = 'overview' | 'borders' | 'fuel' | 'vehicle' | 'emergency';

const TABS: { id: TabId; label: string; icon: string }[] = [
  { id: 'overview', label: 'Genel', icon: '🗺️' },
  { id: 'borders', label: 'Sınırlar', icon: '🛂' },
  { id: 'fuel', label: 'Yakıt & Gider', icon: '⛽' },
  { id: 'vehicle', label: 'Araç & Aile', icon: '🚗' },
  { id: 'emergency', label: 'Acil', icon: '🆘' },
];

function WeatherIcon({ icon, size = 16 }: { icon: string; size?: number }) {
  const style = { width: size, height: size };
  if (icon === 'sun') return <Sun style={style} className="text-amber-400" />;
  if (icon === 'cloud') return <Cloud style={style} className="text-slate-400" />;
  if (icon === 'rain') return <CloudRain style={style} className="text-blue-400" />;
  return <CloudSun style={style} className="text-amber-300" />;
}

function TrafficBadge({ level }: { level: string }) {
  const map: Record<string, { color: string; label: string }> = {
    low: { color: 'bg-emerald-100 text-emerald-700', label: 'Akıcı' },
    normal: { color: 'bg-emerald-100 text-emerald-700', label: 'Normal' },
    moderate: { color: 'bg-amber-100 text-amber-700', label: 'Orta' },
    heavy: { color: 'bg-red-100 text-red-700', label: 'Yoğun' },
  };
  const { color, label } = map[level] || map.normal;
  return <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${color}`}>{label}</span>;
}

function WaitTimeBadge({ minutes }: { minutes: number }) {
  if (minutes < 30) return <span className="text-emerald-600 font-bold text-sm">{minutes} dk</span>;
  if (minutes < 90) return <span className="text-amber-600 font-bold text-sm">{minutes} dk</span>;
  return <span className="text-red-600 font-bold text-sm">{Math.round(minutes / 60)} sa {minutes % 60 > 0 ? `${minutes % 60} dk` : ''}</span>;
}

function WaitBar({ minutes, max = 480 }: { minutes: number; max?: number }) {
  const pct = Math.min((minutes / max) * 100, 100);
  const color = minutes < 30 ? 'bg-emerald-500' : minutes < 90 ? 'bg-amber-500' : 'bg-red-500';
  return (
    <div className="h-1.5 bg-muted rounded-full overflow-hidden flex-1">
      <div className={`h-full rounded-full transition-all duration-700 ${color}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export default function SilaYoluPage() {
  const [activeCountry, setActiveCountry] = useState(0);
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [checklist, setChecklist] = useState<Record<string, boolean>>({});
  const [savedRoute, setSavedRoute] = useState(false);
  const [notifEnabled, setNotifEnabled] = useState(false);
  const [likedReports, setLikedReports] = useState<Set<number>>(new Set());
  const [lastUpdated] = useState(() => new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }));
  const [isOffline] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('sila-checklist');
    if (saved) setChecklist(JSON.parse(saved));
    setSavedRoute(localStorage.getItem('sila-saved') === 'true');
  }, []);

  const toggleCheck = useCallback((key: string) => {
    setChecklist(prev => {
      const next = { ...prev, [key]: !prev[key] };
      localStorage.setItem('sila-checklist', JSON.stringify(next));
      return next;
    });
  }, []);

  const toggleSave = () => {
    const next = !savedRoute;
    setSavedRoute(next);
    localStorage.setItem('sila-saved', String(next));
  };

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({ title: 'Sıla Yolu Rehberi', text: 'GurbetOne ile Almanya → Türkiye rotası', url: window.location.href });
    } else {
      navigator.clipboard.writeText(window.location.href);
    }
  };

  const country = ROUTE_STOPS[activeCountry];
  const nextCountry = ROUTE_STOPS[activeCountry + 1];
  const completedChecks = Object.values(checklist).filter(Boolean).length;
  const totalChecks = VEHICLE_CHECKLIST.reduce((a, c) => a + c.items.length, 0);

  return (
    <div className="flex flex-col w-full min-h-screen bg-background">

      {/* ── Hero Header ──────────────────────────────── */}
      <div className="relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #0A1628 0%, #1B3A7A 55%, #243D73 100%)' }}>
        {/* Decorative grid */}
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '32px 32px' }} />

        <div className="relative px-5 pt-5 pb-6">
          <div className="flex items-center justify-between mb-5">
            <Link href="/" className="flex items-center gap-2 text-white/80 hover:text-white">
              <ChevronLeft className="w-5 h-5" />
              <span className="text-sm font-medium">Ana Sayfa</span>
            </Link>
            <div className="flex items-center gap-2">
              {isOffline && <div className="flex items-center gap-1 bg-white/10 rounded-full px-2 py-1"><WifiOff className="w-3.5 h-3.5 text-white/70" /><span className="text-white/70 text-[10px]">Çevrimdışı</span></div>}
              <button onClick={toggleSave} className={`p-2 rounded-full transition-all ${savedRoute ? 'bg-secondary text-secondary-foreground' : 'bg-white/10 text-white/80'}`}>
                <Heart className={`w-4 h-4 ${savedRoute ? 'fill-current' : ''}`} />
              </button>
              <button onClick={handleShare} className="p-2 rounded-full bg-white/10 text-white/80 hover:bg-white/20">
                <Share2 className="w-4 h-4" />
              </button>
              <button onClick={() => setNotifEnabled(p => !p)} className={`p-2 rounded-full transition-all ${notifEnabled ? 'bg-secondary text-secondary-foreground' : 'bg-white/10 text-white/80'}`}>
                <Bell className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="mb-1">
            <span className="text-xs font-bold tracking-widest text-secondary uppercase">Sıla Yolu Rehberi</span>
          </div>
          <h1 className="text-2xl font-extrabold text-white mb-1 leading-tight">
            Almanya'dan Türkiye'ye
          </h1>
          <p className="text-white/60 text-sm mb-5">Kapsamlı sınır & yol rehberi</p>

          {/* Trip stats */}
          <div className="grid grid-cols-3 gap-2 mb-5">
            {[
              { label: 'Mesafe', value: `~${TOTAL_DISTANCE.toLocaleString()} km` },
              { label: 'Süre', value: `${TOTAL_DURATION_MIN}-${TOTAL_DURATION_MAX} sa` },
              { label: 'Güncelleme', value: lastUpdated },
            ].map(stat => (
              <div key={stat.label} className="bg-white/10 rounded-2xl px-3 py-2.5 text-center backdrop-blur-sm">
                <div className="text-white font-bold text-sm">{stat.value}</div>
                <div className="text-white/50 text-[10px] mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Route Timeline */}
          <div className="flex items-center gap-0 overflow-x-auto pb-1 scrollbar-hide -mx-5 px-5">
            {ROUTE_STOPS.map((stop, i) => (
              <React.Fragment key={stop.code}>
                <button
                  onClick={() => setActiveCountry(i)}
                  className={`flex flex-col items-center shrink-0 transition-all duration-300 ${activeCountry === i ? 'scale-110' : 'opacity-60 hover:opacity-90'}`}
                >
                  <div className={`text-2xl mb-0.5 ${activeCountry === i ? 'drop-shadow-lg' : ''}`}>{stop.flag}</div>
                  <div className={`text-[9px] font-bold whitespace-nowrap ${activeCountry === i ? 'text-secondary' : 'text-white/70'}`}>
                    {stop.code}
                  </div>
                  {activeCountry === i && <div className="w-1 h-1 rounded-full bg-secondary mt-0.5" />}
                </button>
                {i < ROUTE_STOPS.length - 1 && (
                  <div className={`h-px w-6 shrink-0 mx-0.5 transition-colors ${i < activeCountry ? 'bg-secondary' : 'bg-white/20'}`} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* ── Active Country Card ───────────────────────── */}
      <div className="mx-4 -mt-3 bg-card rounded-2xl border shadow-lg p-4 mb-1">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{country.flag}</span>
            <div>
              <h2 className="font-bold text-base">{country.name}</h2>
              <div className="flex items-center gap-1.5 text-muted-foreground text-xs">
                <MapPin className="w-3 h-3" />{country.capital}
                <span>•</span>
                <span>{country.distanceFromDE > 0 ? `DE\'den ${country.distanceFromDE.toLocaleString()} km` : 'Başlangıç'}</span>
              </div>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <div className="flex items-center gap-1.5">
              <WeatherIcon icon={country.weather.icon} size={16} />
              <span className="font-bold text-sm">{country.weather.temp}°C</span>
            </div>
            <TrafficBadge level={country.traffic} />
          </div>
        </div>

        {/* Border to next country */}
        {country.border_with_next && (
          <div className="bg-muted/40 rounded-xl p-3">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5">
                <Flag className="w-3.5 h-3.5 text-primary" />
                <span className="text-xs font-bold text-foreground">{country.border_with_next.name}</span>
              </div>
              <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                <Clock className="w-3 h-3" />
                {country.border_with_next.open_24h ? '24 saat açık' : 'Saatli açık'}
              </div>
            </div>
            <div className="flex items-center gap-3 mb-2">
              <Car className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
              <WaitBar minutes={country.border_with_next.wait_car} />
              <WaitTimeBadge minutes={country.border_with_next.wait_car} />
            </div>
            {country.border_with_next.note && (
              <div className="flex items-start gap-1.5 bg-amber-50 dark:bg-amber-900/20 rounded-lg px-2.5 py-2">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                <span className="text-[11px] text-amber-700 dark:text-amber-400 font-medium">{country.border_with_next.note}</span>
              </div>
            )}
          </div>
        )}
        {!country.border_with_next && (
          <div className="flex items-center gap-2 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl px-3 py-2.5">
            <span className="text-lg">🎉</span>
            <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400">Varış noktasına ulaştınız!</span>
          </div>
        )}
      </div>

      {/* ── Traffic Alerts Strip ──────────────────────── */}
      {TRAFFIC_ALERTS.length > 0 && (
        <div className="mx-4 my-2 flex gap-2 overflow-x-auto scrollbar-hide pb-1">
          {TRAFFIC_ALERTS.map((alert, i) => {
            const stop = ROUTE_STOPS.find(s => s.code === alert.country);
            const severityColor = alert.severity === 'high' ? 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800' : alert.severity === 'medium' ? 'bg-amber-50 border-amber-200 dark:bg-amber-900/20 dark:border-amber-800' : 'bg-emerald-50 border-emerald-200 dark:bg-emerald-900/20 dark:border-emerald-800';
            return (
              <div key={i} className={`shrink-0 w-64 rounded-xl border p-3 ${severityColor}`}>
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="text-base">{stop?.flag}</span>
                  <span className="text-[10px] font-bold text-muted-foreground">{alert.time}</span>
                </div>
                <p className="text-[11px] font-medium text-foreground line-clamp-2">{alert.text}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Tab Bar ──────────────────────────────────── */}
      <div className="sticky top-0 z-40 bg-background/95 backdrop-blur-xl border-b px-4 pt-3">
        <div className="flex gap-1 overflow-x-auto scrollbar-hide pb-3">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-200 ${activeTab === tab.id ? 'bg-primary text-primary-foreground shadow-sm shadow-primary/30' : 'text-muted-foreground hover:text-foreground hover:bg-muted'}`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ── Tab Content ──────────────────────────────── */}
      <div className="flex-1 px-4 py-4 space-y-4 pb-28 animate-in fade-in duration-300">

        {/* ═══ OVERVIEW TAB ════════════════════════════ */}
        {activeTab === 'overview' && (
          <div className="space-y-4">

            {/* Full route weather strip */}
            <div>
              <h3 className="text-sm font-bold mb-3 flex items-center gap-2">
                <Sun className="w-4 h-4 text-amber-400" /> Rota Boyunca Hava Durumu
              </h3>
              <div className="flex gap-2 overflow-x-auto scrollbar-hide -mx-4 px-4 pb-1">
                {ROUTE_STOPS.map(stop => (
                  <div key={stop.code} className="shrink-0 bg-card border rounded-2xl px-3 py-2.5 text-center shadow-sm min-w-[70px]">
                    <span className="text-lg block mb-1">{stop.flag}</span>
                    <WeatherIcon icon={stop.weather.icon} size={18} />
                    <div className="text-xs font-bold mt-1">{stop.weather.temp}°C</div>
                    <div className="text-[9px] text-muted-foreground mt-0.5 leading-tight">{stop.weather.condition}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Rest areas for selected country */}
            <div>
              <h3 className="text-sm font-bold mb-3 flex items-center gap-2">
                <Navigation className="w-4 h-4 text-primary" /> {country.name}'da Mola Noktaları
              </h3>
              <div className="space-y-2">
                {country.restAreas.map((area, i) => (
                  <div key={i} className="bg-card border rounded-2xl p-4 shadow-sm flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <span className="text-base">🅿️</span>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-sm">{area.name}</h4>
                      <p className="text-xs text-muted-foreground mb-2">{area.km}</p>
                      <div className="flex flex-wrap gap-1">
                        {area.facilities.map(f => (
                          <span key={f} className="text-[10px] font-medium bg-muted px-2 py-0.5 rounded-full">{f}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Top fuel stations for selected country */}
            <div>
              <h3 className="text-sm font-bold mb-3 flex items-center gap-2">
                <Fuel className="w-4 h-4 text-amber-500" /> {country.name} — En Ucuz İstasyonlar
              </h3>
              <div className="space-y-2">
                {country.topFuelStations.map((station, i) => (
                  <div key={i} className="bg-card border rounded-2xl p-4 shadow-sm">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-bold text-sm">{station.name}</h4>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                          <MapPin className="w-3 h-3" />{station.location}
                        </div>
                      </div>
                      {i === 0 && <span className="text-[10px] font-bold bg-secondary text-secondary-foreground px-2 py-0.5 rounded-full">En Ucuz</span>}
                    </div>
                    <div className="flex gap-4 mt-3">
                      <div className="text-center">
                        <div className="text-[10px] text-muted-foreground">Benzin</div>
                        <div className="text-sm font-extrabold text-foreground">{station.benzin.toFixed(2)}€</div>
                      </div>
                      <div className="text-center">
                        <div className="text-[10px] text-muted-foreground">Dizel</div>
                        <div className="text-sm font-extrabold text-foreground">{station.dizel.toFixed(2)}€</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* User reports */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <Users className="w-4 h-4 text-primary" /> Kullanıcı Raporları
                </h3>
                <button className="flex items-center gap-1 text-xs font-bold text-primary">
                  <Camera className="w-3.5 h-3.5" /> Rapor Ekle
                </button>
              </div>
              <div className="space-y-3">
                {USER_REPORTS.map(report => {
                  const stop = ROUTE_STOPS.find(s => s.code === report.country);
                  return (
                    <div key={report.id} className="bg-card border rounded-2xl p-4 shadow-sm">
                      <div className="flex items-start gap-3 mb-3">
                        <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold shrink-0">
                          {report.avatar}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm">{report.user}</span>
                            <span className="text-lg">{stop?.flag}</span>
                            <span className="text-[10px] text-muted-foreground">{report.date}</span>
                          </div>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <Clock className="w-3 h-3 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground font-medium">Bekleme: <span className="font-bold text-foreground">{report.wait}</span></span>
                            <span className="text-xs text-muted-foreground">— {report.border}</span>
                          </div>
                        </div>
                      </div>
                      <p className="text-sm text-foreground/80 mb-3 leading-relaxed">{report.text}</p>
                      <button
                        onClick={() => setLikedReports(prev => {
                          const next = new Set(prev);
                          next.has(report.id) ? next.delete(report.id) : next.add(report.id);
                          return next;
                        })}
                        className={`flex items-center gap-1.5 text-xs font-bold transition-colors ${likedReports.has(report.id) ? 'text-primary' : 'text-muted-foreground hover:text-primary'}`}
                      >
                        <ThumbsUp className={`w-3.5 h-3.5 ${likedReports.has(report.id) ? 'fill-current' : ''}`} />
                        {report.likes + (likedReports.has(report.id) ? 1 : 0)} yararlı
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Tips card */}
            <div className="bg-primary/5 border border-primary/20 rounded-2xl p-4">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm mb-1">{country.name} İpucu</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">{country.tips}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ═══ BORDERS TAB ════════════════════════════ */}
        {activeTab === 'borders' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold">Tüm Sınır Kapıları</h3>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <RefreshCw className="w-3 h-3" /> {lastUpdated}
              </div>
            </div>

            {ROUTE_STOPS.filter(s => s.border_with_next).map((stop, i) => {
              const nextStop = ROUTE_STOPS[i + 1];
              const border = stop.border_with_next!;
              const waitColor = border.wait_car < 30 ? 'border-l-emerald-500' : border.wait_car < 90 ? 'border-l-amber-500' : 'border-l-red-500';
              return (
                <div key={stop.code} className={`bg-card border border-l-4 ${waitColor} rounded-2xl p-4 shadow-sm`}>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xl">{stop.flag}</span>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    <span className="text-xl">{nextStop.flag}</span>
                    <div className="flex-1">
                      <h4 className="font-bold text-sm">{border.name}</h4>
                      <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        {border.open_24h ? '7/24 Açık' : 'Saatli'}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 mb-3">
                    <div className="flex items-center gap-2">
                      <Car className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                      <span className="text-xs text-muted-foreground w-20">Otomobil</span>
                      <WaitBar minutes={border.wait_car} />
                      <WaitTimeBadge minutes={border.wait_car} />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm shrink-0">🚛</span>
                      <span className="text-xs text-muted-foreground w-20">TIR/Kamyon</span>
                      <WaitBar minutes={border.wait_truck} />
                      <WaitTimeBadge minutes={border.wait_truck} />
                    </div>
                  </div>

                  {border.note && (
                    <div className="flex items-start gap-2 bg-amber-50 dark:bg-amber-900/20 rounded-xl px-3 py-2 mb-3">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                      <span className="text-[11px] text-amber-700 dark:text-amber-400 font-medium">{border.note}</span>
                    </div>
                  )}

                  {border.docs_needed && (
                    <div>
                      <p className="text-[10px] font-bold text-muted-foreground mb-1.5">GEREKLİ BELGELER</p>
                      <div className="flex flex-wrap gap-1">
                        {border.docs_needed.map(doc => (
                          <span key={doc} className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">{doc}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Duty free section */}
            <div>
              <h3 className="text-sm font-bold mb-3">{country.name} — Gümrük & Duty-Free</h3>
              <div className="space-y-2">
                <div className="bg-card border rounded-2xl p-4 shadow-sm">
                  <p className="text-[10px] font-bold text-muted-foreground mb-1">DUTY-FREE SINIRI</p>
                  <p className="text-sm text-foreground">{country.customs.duty_free}</p>
                </div>
                <div className="bg-card border rounded-2xl p-4 shadow-sm">
                  <p className="text-[10px] font-bold text-muted-foreground mb-1">KISITLAMALAR</p>
                  <p className="text-sm text-foreground">{country.customs.restrictions}</p>
                </div>
                <div className="bg-card border rounded-2xl p-4 shadow-sm">
                  <p className="text-[10px] font-bold text-muted-foreground mb-2">GEREKLİ BELGELER</p>
                  <div className="space-y-1.5">
                    {country.docs.map(doc => (
                      <div key={doc} className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                        <span className="text-sm">{doc}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ═══ FUEL & COSTS TAB ═══════════════════════ */}
        {activeTab === 'fuel' && (
          <div className="space-y-4">

            {/* Trip cost estimate */}
            <div style={{ background: 'linear-gradient(135deg, #1B3A7A, #2563EB)' }} className="rounded-2xl p-4 text-white">
              <p className="text-xs font-bold text-white/60 mb-2 tracking-wide uppercase">Tahmini Toplam Gider (Tek Yön)</p>
              <div className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="text-white/80">Yakıt</span>
                  <span className="font-bold">{ESTIMATED_TRIP_COSTS.fuel}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-white/80">Vignette</span>
                  <span className="font-bold">{ESTIMATED_TRIP_COSTS.vignettes}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-white/80">Geçiş Ücretleri</span>
                  <span className="font-bold">{ESTIMATED_TRIP_COSTS.tolls}</span>
                </div>
                <div className="border-t border-white/20 pt-2 mt-2 flex justify-between">
                  <span className="font-bold">TOPLAM</span>
                  <span className="font-extrabold text-secondary">{ESTIMATED_TRIP_COSTS.total}</span>
                </div>
              </div>
            </div>

            {/* Fuel prices per country */}
            <div>
              <h3 className="text-sm font-bold mb-3 flex items-center gap-2">
                <Fuel className="w-4 h-4 text-amber-500" /> Ülkelere Göre Yakıt Fiyatları
              </h3>
              <div className="bg-card border rounded-2xl overflow-hidden shadow-sm">
                <div className="grid grid-cols-4 bg-muted px-4 py-2.5 text-[10px] font-bold text-muted-foreground uppercase tracking-wide">
                  <span>Ülke</span>
                  <span className="text-center">Benzin</span>
                  <span className="text-center">Dizel</span>
                  <span className="text-center">LPG</span>
                </div>
                {ROUTE_STOPS.map((stop, i) => (
                  <div key={stop.code} className={`grid grid-cols-4 px-4 py-3 items-center border-t ${i === activeCountry ? 'bg-primary/5' : ''}`}>
                    <div className="flex items-center gap-1.5">
                      <span className="text-base">{stop.flag}</span>
                      <span className="text-xs font-bold">{stop.code}</span>
                    </div>
                    <div className="text-center">
                      <span className={`text-xs font-bold ${stop.fuel.benzin === Math.min(...ROUTE_STOPS.map(s => s.fuel.benzin)) ? 'text-emerald-600' : stop.fuel.benzin === Math.max(...ROUTE_STOPS.map(s => s.fuel.benzin)) ? 'text-red-500' : 'text-foreground'}`}>
                        {stop.fuel.benzin.toFixed(2)}€
                      </span>
                    </div>
                    <div className="text-center">
                      <span className={`text-xs font-bold ${stop.fuel.dizel === Math.min(...ROUTE_STOPS.map(s => s.fuel.dizel)) ? 'text-emerald-600' : stop.fuel.dizel === Math.max(...ROUTE_STOPS.map(s => s.fuel.dizel)) ? 'text-red-500' : 'text-foreground'}`}>
                        {stop.fuel.dizel.toFixed(2)}€
                      </span>
                    </div>
                    <div className="text-center text-xs font-bold text-muted-foreground">{stop.fuel.lpg.toFixed(2)}€</div>
                  </div>
                ))}
                <div className="px-4 py-2 bg-muted/30 border-t">
                  <p className="text-[10px] text-muted-foreground">🟢 En ucuz &nbsp; 🔴 En pahalı &nbsp; (EUR/litre)</p>
                </div>
              </div>
            </div>

            {/* Vignette costs */}
            <div>
              <h3 className="text-sm font-bold mb-3">Vignette & Geçiş Ücretleri</h3>
              <div className="space-y-3">
                {ROUTE_STOPS.filter(s => s.vignette?.required).map(stop => (
                  <div key={stop.code} className="bg-card border rounded-2xl p-4 shadow-sm">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-xl">{stop.flag}</span>
                      <div>
                        <h4 className="font-bold text-sm">{stop.name}</h4>
                        <p className="text-[10px] text-muted-foreground">{stop.vignette?.type}</p>
                      </div>
                      <div className="ml-auto">
                        <span className="text-[10px] font-bold bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">Zorunlu</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2 mb-3">
                      {stop.code === 'AT' && [
                        { label: '10 Gün', price: 9.90 },
                        { label: '2 Ay', price: 29.00 },
                        { label: '1 Yıl', price: 103.80 },
                      ].map(opt => (
                        <div key={opt.label} className="bg-muted rounded-xl p-2.5 text-center">
                          <div className="text-xs font-bold">{opt.price}€</div>
                          <div className="text-[10px] text-muted-foreground">{opt.label}</div>
                        </div>
                      ))}
                      {stop.code === 'SI' && [
                        { label: '7 Gün', price: 16.00 },
                        { label: '1 Ay', price: 32.50 },
                        { label: '1 Yıl', price: 117.50 },
                      ].map(opt => (
                        <div key={opt.label} className="bg-muted rounded-xl p-2.5 text-center">
                          <div className="text-xs font-bold">{opt.price}€</div>
                          <div className="text-[10px] text-muted-foreground">{opt.label}</div>
                        </div>
                      ))}
                      {stop.code === 'BG' && [
                        { label: '7 Gün', price: 15.00 },
                        { label: '1 Ay', price: 30.00 },
                        { label: '1 Yıl', price: 97.00 },
                      ].map(opt => (
                        <div key={opt.label} className="bg-muted rounded-xl p-2.5 text-center">
                          <div className="text-xs font-bold">{opt.price}€</div>
                          <div className="text-[10px] text-muted-foreground">{opt.label}</div>
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <span>🛒</span>
                      <span>{stop.vignette?.buy_at}</span>
                    </div>
                  </div>
                ))}

                {/* Toll info for non-vignette countries */}
                {ROUTE_STOPS.filter(s => s.toll.required && !s.vignette?.required).map(stop => (
                  <div key={stop.code} className="bg-card border rounded-2xl p-4 shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xl">{stop.flag}</span>
                      <div>
                        <h4 className="font-bold text-sm">{stop.name} — Gişe Ücreti</h4>
                        <p className="text-[10px] text-muted-foreground">Vignette yok, gişeden ödeme</p>
                      </div>
                    </div>
                    <p className="text-sm font-bold text-primary">{stop.toll.estimated}</p>
                    {stop.toll.special && <p className="text-xs text-muted-foreground mt-1">{stop.toll.special}</p>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ═══ VEHICLE & FAMILY TAB ═══════════════════ */}
        {activeTab === 'vehicle' && (
          <div className="space-y-4">

            {/* Checklist progress */}
            <div className="bg-card border rounded-2xl p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-bold text-sm">Araç Hazırlık Listesi</h3>
                <span className="text-xs font-bold text-primary">{completedChecks}/{totalChecks}</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden mb-1">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-500"
                  style={{ width: `${totalChecks > 0 ? (completedChecks / totalChecks) * 100 : 0}%` }}
                />
              </div>
              <p className="text-[11px] text-muted-foreground">
                {completedChecks === totalChecks ? '✅ Harika! Her şey hazır.' : `${totalChecks - completedChecks} madde kaldı`}
              </p>
            </div>

            {/* Checklist by category */}
            <div className="space-y-3">
              {VEHICLE_CHECKLIST.map(cat => (
                <div key={cat.category} className="bg-card border rounded-2xl p-4 shadow-sm">
                  <h4 className="font-bold text-sm mb-3 text-primary">{cat.category}</h4>
                  <div className="space-y-2">
                    {cat.items.map(item => {
                      const key = `${cat.category}:${item}`;
                      const checked = !!checklist[key];
                      return (
                        <button
                          key={item}
                          onClick={() => toggleCheck(key)}
                          className="w-full flex items-center gap-3 text-left group"
                        >
                          {checked
                            ? <CheckSquare className="w-5 h-5 text-primary shrink-0" />
                            : <Square className="w-5 h-5 text-muted-foreground shrink-0 group-hover:text-primary transition-colors" />
                          }
                          <span className={`text-sm flex-1 ${checked ? 'line-through text-muted-foreground' : 'text-foreground'}`}>{item}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Family tips */}
            <div>
              <h3 className="text-sm font-bold mb-3 flex items-center gap-2">
                <Users className="w-4 h-4 text-primary" /> Aileyle Seyahat İpuçları
              </h3>
              <div className="space-y-2">
                {FAMILY_TIPS.map((tip, i) => (
                  <div key={i} className="bg-card border rounded-2xl p-4 shadow-sm flex items-start gap-3">
                    <span className="text-2xl shrink-0">{tip.icon}</span>
                    <div>
                      <h4 className="font-bold text-sm mb-0.5">{tip.title}</h4>
                      <p className="text-xs text-muted-foreground leading-relaxed">{tip.tip}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Offline info */}
            <div className="bg-primary/5 border border-primary/20 rounded-2xl p-4">
              <div className="flex items-start gap-3">
                <WifiOff className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm mb-1">Çevrimdışı Bilgi</h4>
                  <p className="text-xs text-muted-foreground mb-3">Sınır bölgelerinde internet olmayabilir. Önemli bilgileri kaydet:</p>
                  <div className="space-y-1">
                    {['Tüm ülke acil numaraları', 'Sınır belgesi gereksinimleri', 'Araç kontrol listesi', 'Vignette bilgileri'].map(item => (
                      <div key={item} className="flex items-center gap-2">
                        <Download className="w-3 h-3 text-primary" />
                        <span className="text-xs font-medium">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ═══ EMERGENCY TAB ══════════════════════════ */}
        {activeTab === 'emergency' && (
          <div className="space-y-4">
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">🆘</span>
                <h3 className="font-bold text-sm text-red-700 dark:text-red-400">Avrupa Genel Acil Hat</h3>
              </div>
              <p className="text-4xl font-extrabold text-red-600 mb-1">112</p>
              <p className="text-xs text-red-600/80">Tüm Avrupa ülkelerinde geçerli — polis, ambulans, itfaiye</p>
            </div>

            <div>
              <h3 className="text-sm font-bold mb-3">Ülkelere Göre Acil Numaralar</h3>
              <div className="space-y-3">
                {ROUTE_STOPS.map(stop => (
                  <div key={stop.code} className="bg-card border rounded-2xl p-4 shadow-sm">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-2xl">{stop.flag}</span>
                      <h4 className="font-bold text-sm">{stop.name}</h4>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { icon: '👮', label: 'Polis', number: stop.emergency.police },
                        { icon: '🚑', label: 'Ambulans', number: stop.emergency.ambulance },
                        { icon: '🚒', label: 'İtfaiye', number: stop.emergency.fire },
                        { icon: '🔧', label: 'Yol Yardım', number: stop.emergency.roadside },
                      ].map(item => (
                        <a
                          key={item.label}
                          href={`tel:${item.number.replace(/\s/g, '')}`}
                          className="flex items-center gap-2 bg-muted rounded-xl px-3 py-2.5 hover:bg-primary hover:text-primary-foreground transition-colors group"
                        >
                          <span className="text-base shrink-0">{item.icon}</span>
                          <div>
                            <div className="text-[10px] text-muted-foreground group-hover:text-primary-foreground/70">{item.label}</div>
                            <div className="text-xs font-bold">{item.number}</div>
                          </div>
                          <Phone className="w-3 h-3 ml-auto text-muted-foreground group-hover:text-primary-foreground" />
                        </a>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Embassy info */}
            <div className="bg-card border rounded-2xl p-4 shadow-sm">
              <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
                <span className="text-lg">🏛️</span> Türk Büyükelçilikleri
              </h4>
              <div className="space-y-2">
                {[
                  { country: 'Avusturya 🇦🇹', tel: '+43 1 505 30 44' },
                  { country: 'Slovenya 🇸🇮', tel: '+386 1 426 3234' },
                  { country: 'Hırvatistan 🇭🇷', tel: '+385 1 377 2244' },
                  { country: 'Sırbistan 🇷🇸', tel: '+381 11 322 1430' },
                  { country: 'Bulgaristan 🇧🇬', tel: '+359 2 935 5500' },
                ].map(emb => (
                  <div key={emb.country} className="flex items-center justify-between py-2 border-b last:border-0">
                    <span className="text-xs font-medium">{emb.country}</span>
                    <a href={`tel:${emb.tel.replace(/\s/g, '')}`} className="flex items-center gap-1 text-xs font-bold text-primary">
                      <Phone className="w-3 h-3" />
                      {emb.tel}
                    </a>
                  </div>
                ))}
              </div>
            </div>

            {/* Important warnings */}
            <div>
              <h3 className="text-sm font-bold mb-3">Önemli Uyarılar</h3>
              <div className="space-y-2">
                {[
                  { icon: '🚓', text: 'Hırvatistan\'da reflektif yelek araç içinde erişilebilir olmalı.' },
                  { icon: '🍺', text: 'Sırbistan\'da alkollü araç sürme sınırı çok düşük (0.03‰). Kesinlikle içme!' },
                  { icon: '📱', text: 'Tüm ülkelerde sürüş sırasında telefon kullanımı yasak. Araç kiti kullan.' },
                  { icon: '🚦', text: 'Bulgaristan\'da şehir içi hız radarları çok yoğun. Hız sınırlarına uyu.' },
                  { icon: '💊', text: 'Türkiye\'ye ilaç götürürken Türkçe reçete veya orijinal ambalaj zorunlu.' },
                ].map((w, i) => (
                  <div key={i} className="bg-card border rounded-2xl p-3.5 flex items-start gap-3 shadow-sm">
                    <span className="text-xl shrink-0">{w.icon}</span>
                    <p className="text-xs text-foreground leading-relaxed">{w.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
