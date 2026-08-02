// ─── Sıla Yolu & Border Guide — Static Data ───────────────────────────────

export interface CountryStop {
  code: string;
  flag: string;
  name: string;
  capital: string;
  distanceFromDE: number; // km
  weather: { temp: number; condition: string; icon: 'sun' | 'cloud' | 'cloud-sun' | 'rain' };
  traffic: 'low' | 'normal' | 'moderate' | 'heavy';
  fuel: { benzin: number; dizel: number; lpg: number };
  vignette: null | {
    required: boolean;
    type?: string;
    price_7day?: number;
    price_10day?: number;
    price_1month?: number;
    price_2month?: number;
    price_1year?: number;
    buy_at?: string;
  };
  toll: { required: boolean; estimated: string; special?: string };
  emergency: { police: string; ambulance: string; fire: string; roadside: string };
  border_with_next: null | {
    name: string;
    wait_car: number; // minutes
    wait_truck: number;
    open_24h: boolean;
    note?: string;
    docs_needed?: string[];
  };
  customs: { duty_free: string; restrictions: string };
  docs: string[];
  tips: string;
  restAreas: Array<{ name: string; km: string; facilities: string[] }>;
  topFuelStations: Array<{ name: string; location: string; benzin: number; dizel: number }>;
}

export const ROUTE_STOPS: CountryStop[] = [
  {
    code: 'DE', flag: '🇩🇪', name: 'Almanya', capital: 'Berlin',
    distanceFromDE: 0,
    weather: { temp: 18, condition: 'Parçalı Bulutlu', icon: 'cloud-sun' },
    traffic: 'normal',
    fuel: { benzin: 1.75, dizel: 1.65, lpg: 0.89 },
    vignette: null,
    toll: { required: false, estimated: 'LKW için HMKat zorunlu, otomobil ücretsiz' },
    emergency: { police: '110', ambulance: '112', fire: '112', roadside: '0800 222 2222 (ADAC)' },
    border_with_next: {
      name: 'Suben / Passau (DE→AT)',
      wait_car: 10, wait_truck: 25, open_24h: true,
      docs_needed: ['AB Kimliği veya Pasaport', 'Araç Ruhsatı', 'Yeşil Kart (Sigorta)'],
      note: 'Schengen sınırı — genellikle akıcı geçiş.'
    },
    customs: { duty_free: 'AB serbest dolaşım kuralları geçerli', restrictions: 'Tarım ürünleri için kontrol olabilir' },
    docs: ['AB Kimliği veya Pasaport', 'Ehliyet', 'Araç Ruhsatı', 'Zorunlu Trafik Sigortası'],
    tips: 'Almanya\'da Autobahn ücretsiz. Şehir içlerinde hız sınırına dikkat!',
    restAreas: [
      { name: 'Irschenberg', km: 'A8 — 60 km', facilities: ['Restoran', 'WC', 'Yakıt', 'Alışveriş'] },
      { name: 'Inntaldreieck', km: 'A93 — 95 km', facilities: ['WC', 'Yakıt', 'Küçük Market'] },
    ],
    topFuelStations: [
      { name: 'ARAL Rosenheim', location: 'A8 Çıkış 100', benzin: 1.73, dizel: 1.63 },
      { name: 'Shell München-Süd', location: 'A95', benzin: 1.76, dizel: 1.66 },
    ],
  },
  {
    code: 'AT', flag: '🇦🇹', name: 'Avusturya', capital: 'Viyana',
    distanceFromDE: 130,
    weather: { temp: 16, condition: 'Güneşli', icon: 'sun' },
    traffic: 'normal',
    fuel: { benzin: 1.62, dizel: 1.58, lpg: 0.78 },
    vignette: {
      required: true, type: 'Digital e-Vignette',
      price_10day: 9.90, price_2month: 29.00, price_1year: 103.80,
      buy_at: 'asfinag.at, sınır kavşakları veya benzin istasyonları'
    },
    toll: { required: true, estimated: '~12€ (tünel geçişleri)', special: 'Karawanken Tüneli: €8.50 • Brenner: €11.50' },
    emergency: { police: '133', ambulance: '144', fire: '122', roadside: '+43 120 120 120 (ÖAMTC)' },
    border_with_next: {
      name: 'Spielfeld / Šentilj (AT→SI)',
      wait_car: 15, wait_truck: 45, open_24h: true,
      note: 'Genellikle sorunsuz. Trafik sıkışık olabilir.'
    },
    customs: { duty_free: 'AB kuralları geçerli', restrictions: 'Hayvan ürünleri için veteriner belgesi gerekebilir' },
    docs: ['Pasaport veya AB Kimliği', 'Araç Ruhsatı', 'Yeşil Kart', 'e-Vignette (dijital)'],
    tips: 'Vignette almadan otoyola girme! Para cezası: €120+. Karawanken Tüneli\'nde ayrıca bilet alınır.',
    restAreas: [
      { name: 'Mondsee', km: 'A1 — 45 km', facilities: ['Restoran', 'WC', 'Yakıt', 'Duş', 'WiFi'] },
      { name: 'Gleinalm Tüneli Önü', km: 'A9 — 170 km', facilities: ['WC', 'Yakıt', 'Market'] },
    ],
    topFuelStations: [
      { name: 'OMV Salzburg-Süd', location: 'A10 Çıkış 14', benzin: 1.59, dizel: 1.55 },
      { name: 'BP Graz-West', location: 'A2 Çıkış 174', benzin: 1.63, dizel: 1.58 },
    ],
  },
  {
    code: 'SI', flag: '🇸🇮', name: 'Slovenya', capital: 'Ljubljana',
    distanceFromDE: 430,
    weather: { temp: 20, condition: 'Parçalı Bulutlu', icon: 'cloud-sun' },
    traffic: 'moderate',
    fuel: { benzin: 1.52, dizel: 1.48, lpg: 0.72 },
    vignette: {
      required: true, type: 'Digital e-Vignette',
      price_7day: 16.00, price_1month: 32.50, price_1year: 117.50,
      buy_at: 'evinjeta.si veya sınır istasyonları'
    },
    toll: { required: false, estimated: 'Vignette yeterli (otoyollar dahil)' },
    emergency: { police: '113', ambulance: '112', fire: '112', roadside: '+386 1 530 5300 (AMZS)' },
    border_with_next: {
      name: 'Obrežje / Gruškovje (SI→HR)',
      wait_car: 45, wait_truck: 90, open_24h: true,
      note: 'Yaz aylarında 2-3 saat bekleme! Sabah erken veya gece geç tercih et.'
    },
    customs: { duty_free: 'AB kuralları (Schengen bölgesi)', restrictions: 'Schengen içi kontrol minimum' },
    docs: ['AB Kimliği veya Pasaport', 'Araç Ruhsatı', 'Yeşil Kart', 'e-Vignette'],
    tips: 'Ljubljana şehri güzel — kısa mola ver. Alternatif: Maribor üzeri geç, trafik daha az.',
    restAreas: [
      { name: 'Vrhnika', km: 'A1 — 20 km', facilities: ['WC', 'Yakıt', 'Restoran'] },
      { name: 'Počivališče Areh', km: 'A1 — 60 km', facilities: ['WC', 'Yakıt', 'Kafe', 'Çocuk Oyun Alanı'] },
    ],
    topFuelStations: [
      { name: 'Petrol Ljubljana-Jug', location: 'A1 Çıkış 5', benzin: 1.50, dizel: 1.46 },
      { name: 'OMV Novo Mesto', location: 'A2 Çıkış 28', benzin: 1.53, dizel: 1.49 },
    ],
  },
  {
    code: 'HR', flag: '🇭🇷', name: 'Hırvatistan', capital: 'Zagreb',
    distanceFromDE: 620,
    weather: { temp: 24, condition: 'Güneşli', icon: 'sun' },
    traffic: 'heavy',
    fuel: { benzin: 1.48, dizel: 1.44, lpg: 0.68 },
    vignette: null,
    toll: { required: true, estimated: '~18€ (Zagreb-Slavonski Brod)', special: 'ENC transponder kabul edilir. Ödeme: Kuna/EUR/Kart' },
    emergency: { police: '192', ambulance: '194', fire: '193', roadside: '+385 1 1987 (HAK)' },
    border_with_next: {
      name: 'Bajakovo / Batrovci (HR→RS)',
      wait_car: 90, wait_truck: 180, open_24h: true,
      note: '⚠️ En yoğun sınır kapısı! Temmuz-Ağustos: 3-6 saat bekleme. Alternatif: Erdut/Beli Manastir kapısı daha sakin.'
    },
    customs: { duty_free: 'AB kuralları geçerli', restrictions: 'Hayvan ve gıda ürünleri kontrol' },
    docs: ['Pasaport veya AB Kimliği', 'Araç Ruhsatı', 'Yeşil Kart'],
    tips: 'A3 otoyolu Zagreb-Slavonski Brod iyi durumda. Toll booth\'larda Karta veya nakit hazırla.',
    restAreas: [
      { name: 'Lučko', km: 'A3 — 10 km', facilities: ['Restoran', 'WC', 'Yakıt', 'Alışveriş', 'ATM'] },
      { name: 'Okučani', km: 'A3 — 90 km', facilities: ['WC', 'Yakıt', 'Restoran', 'Duş'] },
    ],
    topFuelStations: [
      { name: 'INA Zagreb-Istok', location: 'A3 Çıkış 8', benzin: 1.46, dizel: 1.42 },
      { name: 'CRODUX Slavonski Brod', location: 'A3 Çıkış 148', benzin: 1.49, dizel: 1.45 },
    ],
  },
  {
    code: 'RS', flag: '🇷🇸', name: 'Sırbistan', capital: 'Belgrad',
    distanceFromDE: 980,
    weather: { temp: 26, condition: 'Sıcak & Güneşli', icon: 'sun' },
    traffic: 'moderate',
    fuel: { benzin: 1.38, dizel: 1.32, lpg: 0.62 },
    vignette: null,
    toll: { required: true, estimated: '~12€ (Belgrad-Niš)', special: 'Köprüler ayrıca ücretli. Nakit veya kart.' },
    emergency: { police: '192', ambulance: '194', fire: '193', roadside: '1987 (AMSS)' },
    border_with_next: {
      name: 'Gradina / Kalotina (RS→BG)',
      wait_car: 60, wait_truck: 120, open_24h: true,
      note: 'Akşam 20:00-24:00 arası daha az yoğun. Sabah 06:00-09:00 ideal.'
    },
    customs: {
      duty_free: '200 sigara veya 250g tütün, 1L alkol veya 2L şarap, 50ml parfüm',
      restrictions: 'Döviz beyanı: 10.000€ üzeri yazılı beyan zorunlu'
    },
    docs: ['Pasaport (AB Kimliği yeterli)', 'Araç Ruhsatı', 'Yeşil Kart', 'CEMT veya geçici ithal belgesi'],
    tips: 'Sırbistan AB üyesi değil — pasaporta giriş damgası vurulur. Belgrad\'da kısa mola ver, yakıt ucuz!',
    restAreas: [
      { name: 'Pećinci', km: 'E70 — 40 km', facilities: ['WC', 'Yakıt', 'Restoran', 'Market'] },
      { name: 'Pojate', km: 'E75 — 180 km', facilities: ['WC', 'Yakıt', 'Restoran', 'Çocuk Oyun Alanı'] },
    ],
    topFuelStations: [
      { name: 'NIS Beograd-Jug', location: 'E75 Çıkış 5', benzin: 1.36, dizel: 1.30 },
      { name: 'OMV Niš-Sever', location: 'E75 Çıkış 224', benzin: 1.39, dizel: 1.33 },
    ],
  },
  {
    code: 'BG', flag: '🇧🇬', name: 'Bulgaristan', capital: 'Sofya',
    distanceFromDE: 1400,
    weather: { temp: 28, condition: 'Güneşli', icon: 'sun' },
    traffic: 'normal',
    fuel: { benzin: 1.42, dizel: 1.37, lpg: 0.65 },
    vignette: {
      required: true, type: 'e-Vignette (Elektronik)',
      price_7day: 15.00, price_1month: 30.00, price_1year: 97.00,
      buy_at: 'bgtoll.bg, sınırda veya bayiler'
    },
    toll: { required: true, estimated: '~5€ Trakia A1 otoyolu', special: '2024\'ten itibaren yeni e-toll sistemi aktif' },
    emergency: { police: '166', ambulance: '150', fire: '160', roadside: '+359 32 900 033 (UBA)' },
    border_with_next: {
      name: 'Kapıkule / Lesovo (BG→TR)',
      wait_car: 120, wait_truck: 240, open_24h: true,
      note: '🔴 Kritik! Temmuz-Ağustos: 4-8 saat bekleme. Alternatif: Dereköy/Hamzabeyli kapısı daha sakin (Trakya içi).'
    },
    customs: { duty_free: 'AB kuralları', restrictions: 'Gıda maddesi kontrolü sıkı. Et ve süt ürünleri kısıtlı.' },
    docs: ['Pasaport veya AB Kimliği', 'Araç Ruhsatı', 'Yeşil Kart', 'e-Vignette'],
    tips: 'Sofya çevresinde radar çok! Hız sınırları: Şehir içi 50km, otoyol 140km. Trakia otoyolu A1 iyi durumda.',
    restAreas: [
      { name: 'Ихтиман (İhtiman)', km: 'A1 — 65 km', facilities: ['WC', 'Yakıt', 'Restoran', 'Market'] },
      { name: 'Нова Загора (Nova Zagora)', km: 'A1 — 280 km', facilities: ['Restoran', 'WC', 'Yakıt', 'Duş', 'WiFi'] },
    ],
    topFuelStations: [
      { name: 'Lukoil Sofia-Yug', location: 'A1 Çıkış 4', benzin: 1.40, dizel: 1.35 },
      { name: 'Shell Plovdiv', location: 'A1 Çıkış 129', benzin: 1.44, dizel: 1.38 },
    ],
  },
  {
    code: 'TR', flag: '🇹🇷', name: 'Türkiye', capital: 'İstanbul',
    distanceFromDE: 2200,
    weather: { temp: 30, condition: 'Sıcak & Güneşli', icon: 'sun' },
    traffic: 'moderate',
    fuel: { benzin: 1.20, dizel: 1.15, lpg: 0.48 },
    vignette: null,
    toll: { required: true, estimated: '~25€ İstanbul-Ankara (HGS/OGS)', special: 'Boğaz Köprüleri HGS zorunlu. Sınırda HGS alınabilir.' },
    emergency: { police: '155', ambulance: '112', fire: '110', roadside: '444 1 365 (TTK)' },
    border_with_next: null,
    customs: {
      duty_free: '200 sigara, 1L içki veya 2x0.5L + 2L şarap, 200ml parfüm, 500g kahve, 200g çay. Araç 2 yıl içinde çıkmalı!',
      restrictions: 'İlaç için Türkçe reçete veya orijinal ambalaj. Drone ithali yasak. 1000€ üzeri döviz beyanı önerilir.'
    },
    docs: ['Pasaport (min. 6 ay geçerli)', 'Ehliyet', 'Araç Ruhsatı', 'Türkiye Zorunlu Trafik Sigortası (sınırda alınabilir)', 'Yeşil Kart (Türkiye dahil)'],
    tips: 'Kapıkule alternatifi: Dereköy (Hamzabeyli) daha sakin. HGS etiketini sınırda al (5 TL). İstanbul\'a girmeden önce yakıt doldur.',
    restAreas: [
      { name: 'Lüleburgaz Mola', km: 'O-3 — 50 km', facilities: ['WC', 'Yakıt', 'Restoran', 'Çay Ocağı'] },
      { name: 'Kınalı Tesisleri', km: 'O-3 — 75 km', facilities: ['Restoran', 'WC', 'Market', 'Duş', 'Namaz Odası', 'WiFi'] },
    ],
    topFuelStations: [
      { name: 'Petrol Ofisi Edirne', location: 'Sınır çıkış 2 km', benzin: 1.18, dizel: 1.12 },
      { name: 'Shell Lüleburgaz', location: 'O-3 Km 48', benzin: 1.22, dizel: 1.17 },
    ],
  },
];

export const TOTAL_DISTANCE = 2200; // km
export const TOTAL_DURATION_MIN = 22; // hours
export const TOTAL_DURATION_MAX = 28; // hours

export const VEHICLE_CHECKLIST = [
  { category: 'Araç Kontrolü', items: [
    'Motor yağı seviyesi kontrol',
    'Soğutma suyu kontrolü',
    'Lastik basıncı (dolu yük için +0.3 bar)',
    'Yedek lastik ve kriko',
    'Fren sistemi kontrolü',
    'Klima gaz kontrolü',
    'Ön cam silecekleri',
    'Tüm lambalar çalışıyor mu?',
    'Akü kontrolü',
    'Hava filtresi',
  ]},
  { category: 'Zorunlu Ekipman', items: [
    'Reflektif yelek (her ülkede zorunlu)',
    'Uyarı üçgeni (2 adet önerilir)',
    'İlk yardım çantası',
    'Yangın söndürücü (TR\'de zorunlu)',
    'Kar zinciri (kış)',
    'Yedek ampul seti',
    'Çeki halatı',
    'Taşınabilir hava pompası',
  ]},
  { category: 'Belgeler', items: [
    'Pasaport (tüm yolcular)',
    'Ehliyet',
    'Araç ruhsatı',
    'Yeşil Kart (tüm ülkeleri kapsamalı)',
    'Yeşil Kart fotokopisi (x2)',
    'Acil iletişim listesi (yazılı)',
    'Sigorta poliçesi',
    'Kaza tespit tutanağı formu',
  ]},
  { category: 'Konfor & Acil', items: [
    'Yeterli nakit (EUR + yerel para)',
    'Banka kartı (Visa/Mastercard)',
    'Telefon şarj kablosu + araç adaptörü',
    'Power bank',
    'Su ve atıştırmalık (min. 6 saatlik)',
    'Güneş kremi',
    'İlaçlar ve reçeteler',
    'Plastik poşetler (çöp)',
  ]},
];

export const FAMILY_TIPS = [
  { icon: '🧒', title: 'Çocuk Koltuğu', tip: 'Tüm ülkelerde zorunlu. 9-18 kg için forward-facing, 0-9 kg için rear-facing koltuk kullan.' },
  { icon: '🎮', title: 'Eğlence', tip: 'Tablet + offline içerik (Netflix indirme), sesli kitap ve oyunlar hazırla. Her 2-3 saatte mola ver.' },
  { icon: '🍎', title: 'Sağlıklı Besleme', tip: 'Meyve, kuruyemiş, sandviç hazırla. Benzin istasyonu yiyecekleri hem pahalı hem sağlıksız.' },
  { icon: '🚽', title: 'Tuvalet Molaları', tip: 'Çocuklarla 1.5-2 saatlik aralıklarla mola ver. Seyahat öncesi çocuklara söyle.' },
  { icon: '🌡️', title: 'Araç Sıcaklığı', tip: 'Klima direkt çocuğa değil üst tarafa yönlendir. Uzun yolda 21-23°C ideal.' },
  { icon: '🏥', title: 'Acil İlaç', tip: 'Ateş düşürücü, bulantı kesici, bant, antiseptik. Her ülkenin acil numarasını kaydet.' },
  { icon: '🌙', title: 'Gece Sürüşü', tip: 'Çocuklar uyurken yol almak daha kolay. Sınırdan 2-3 saat önce mola ver, dinlen.' },
  { icon: '📱', title: 'Offline Harita', tip: 'Google Maps ve Maps.me\'yi offline indir. Sırbistan ve Bulgaristan\'da roaming pahalı!' },
];

export const USER_REPORTS = [
  {
    id: 1,
    user: 'Mehmet K.',
    avatar: 'MK',
    country: 'HR',
    border: 'Bajakovo',
    date: '1 Ağustos 2026',
    wait: '4 saat',
    text: 'Bajakovo\'da korkunç kuyruk vardı. Sabah 06:00\'da girdik, 10:00\'da geçebildik. Erken kalkmayı öneririm!',
    likes: 47,
    photo: null,
  },
  {
    id: 2,
    user: 'Fatma Y.',
    avatar: 'FY',
    country: 'BG',
    border: 'Kapıkule',
    date: '30 Temmuz 2026',
    wait: '6 saat',
    text: 'Kapıkule\'de rezalet. Alternatif: Dereköy\'den geçtik, sadece 45 dakika sürdü. MUTLAKA öneririm!',
    likes: 89,
    photo: null,
  },
  {
    id: 3,
    user: 'Ali R.',
    avatar: 'AR',
    country: 'RS',
    border: 'Batrovci',
    date: '28 Temmuz 2026',
    wait: '2 saat',
    text: 'Sırbistan Belgrad çevresi yol çalışması var, navigasyon farklı rota gösteriyor. HAK uygulamasını indir.',
    likes: 33,
    photo: null,
  },
  {
    id: 4,
    user: 'Ayşe D.',
    avatar: 'AD',
    country: 'TR',
    border: 'Kapıkule',
    date: '25 Temmuz 2026',
    wait: '1.5 saat',
    text: 'Kapıkule\'de Türk tarafı çok hızlı, Bulgar tarafı yavaş. Gece 02:00\'da geçtik, çok rahat.',
    likes: 62,
    photo: null,
  },
];

export const TRAFFIC_ALERTS = [
  { country: 'HR', severity: 'high', text: 'A3 Zagreb-Slavonski Brod: Yüksek tatil trafiği. Uzun kuyruklar bekleniyor.', time: 'Bugün 10:00' },
  { country: 'BG', severity: 'medium', text: 'A1 Sofya-Plovdiv: Yol çalışması, sağ şerit kapalı. 20 km yavaş trafik.', time: 'Bugün 08:30' },
  { country: 'DE', severity: 'low', text: 'A8 München-Salzburg: Normal trafik. Geçiş sorunsuz.', time: 'Bugün 09:00' },
];

export const VIGNETTE_COSTS = {
  AT: { '10 gün': 9.90, '2 ay': 29.00, '1 yıl': 103.80 },
  SI: { '7 gün': 16.00, '1 ay': 32.50, '1 yıl': 117.50 },
  BG: { '7 gün': 15.00, '1 ay': 30.00, '1 yıl': 97.00 },
};

export const ESTIMATED_TRIP_COSTS = {
  fuel: '~140-170€ (dizel, 50L tank, ~7L/100km)',
  vignettes: '~41€ (AT 10 gün + SI 7 gün + BG 7 gün)',
  tolls: '~50€ (HR + RS + TR tahmini)',
  total: '~230-260€ (tek yön, yakıt dahil)',
};
