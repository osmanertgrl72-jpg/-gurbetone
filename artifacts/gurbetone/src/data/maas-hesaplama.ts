// ─── Germany Salary & Tax Center — Data & Calculation Engine ─────────────────

// ── Types ──────────────────────────────────────────────────────────────────────
export interface SalaryResult {
  gross: number; net: number;
  rente: number; kv: number; pv: number; av: number;
  svTotal: number;
  lohnsteuer: number; soli: number; kirchen: number;
  taxTotal: number; totalDeductions: number;
  effectiveRate: number; taxRate: number; svRate: number;
  grossAnnual: number; netAnnual: number;
}

export interface TaxClass {
  id: number; label: string; description: string; suitable: string; icon: string;
}

// ── Constants ─────────────────────────────────────────────────────────────────
export const GRUNDFREIBETRAG_2024 = 11_604;
export const WERBUNGSKOSTEN_PAUSCHALE = 1_230;
export const SONDERAUSGABEN_PAUSCHALE = 36;
export const ENTLASTUNGSBETRAG = 4_260; // Steuerklasse II
export const RV_CEILING_MONTHLY = 7_550;
export const KV_CEILING_MONTHLY = 5_175;
export const MINDESTLOHN_2024 = 12.41;
export const MINDESTLOHN_2025 = 12.82;
export const SOLI_FREIGRENZE = 18_130; // annual Lohnsteuer threshold

// ── Lohnsteuer Formula 2024 ───────────────────────────────────────────────────
function calcLohnsteuerAnnual(zvE: number): number {
  if (zvE <= 0) return 0;
  if (zvE <= GRUNDFREIBETRAG_2024) return 0;
  if (zvE <= 17_005) {
    const y = (zvE - GRUNDFREIBETRAG_2024) / 10_000;
    return Math.floor((979.18 * y + 1_400) * y);
  }
  if (zvE <= 66_760) {
    const z = (zvE - 17_005) / 10_000;
    return Math.floor((192.59 * z + 2_397) * z + 966.53);
  }
  if (zvE <= 277_825) return Math.floor(0.42 * zvE - 10_602.13);
  return Math.floor(0.45 * zvE - 18_936.88);
}

// ── Main Net Salary Calculation ───────────────────────────────────────────────
export function calcNetSalary(
  grossMonthly: number,
  taxClass: number = 1,
  kirchensteuer: boolean = false,
  hasChildren: boolean = true,
  state: string = 'BY'
): SalaryResult {
  const gross = grossMonthly;
  const grossAnnual = gross * 12;

  // Social insurance bases
  const rvBase = Math.min(gross, RV_CEILING_MONTHLY);
  const kvBase = Math.min(gross, KV_CEILING_MONTHLY);

  // Social insurance (employee share)
  const rente = rvBase * 0.093;          // 9.3 %
  const kv    = kvBase * 0.082;          // 7.3 % statutory + ~0.9 % Zusatzbeitrag
  const pv    = kvBase * (hasChildren ? 0.017 : 0.0205); // 1.7 % / 2.05 %
  const av    = rvBase * 0.013;          // 1.3 %
  const svTotal = rente + kv + pv + av;
  const svAnnual = svTotal * 12;

  // Taxable income (zvE)
  let zvE = grossAnnual - svAnnual - WERBUNGSKOSTEN_PAUSCHALE - SONDERAUSGABEN_PAUSCHALE;

  let lohnsteuerAnnual: number;
  if (taxClass === 1 || taxClass === 4) {
    lohnsteuerAnnual = calcLohnsteuerAnnual(Math.max(0, zvE));
  } else if (taxClass === 2) {
    lohnsteuerAnnual = calcLohnsteuerAnnual(Math.max(0, zvE - ENTLASTUNGSBETRAG));
  } else if (taxClass === 3) {
    // Splitting: 2 × tax(zvE / 2)
    lohnsteuerAnnual = 2 * calcLohnsteuerAnnual(Math.max(0, zvE / 2));
  } else if (taxClass === 5) {
    // No Grundfreibetrag applied at source — approximate
    const zvE5 = Math.max(0, grossAnnual - svAnnual);
    lohnsteuerAnnual = Math.floor(calcLohnsteuerAnnual(zvE5) * 1.45);
  } else { // class 6 — second job, no deductions
    const zvE6 = Math.max(0, grossAnnual);
    lohnsteuerAnnual = Math.floor(calcLohnsteuerAnnual(zvE6) * 1.8);
  }
  lohnsteuerAnnual = Math.max(0, lohnsteuerAnnual);

  // Solidaritätszuschlag (largely abolished — only high earners)
  const soliAnnual = lohnsteuerAnnual > SOLI_FREIGRENZE
    ? Math.floor((lohnsteuerAnnual - SOLI_FREIGRENZE) * 0.055)
    : 0;

  // Kirchensteuer
  const kirchenRate = ['BY', 'BW'].includes(state) ? 0.08 : 0.09;
  const kirchenAnnual = kirchensteuer ? Math.floor(lohnsteuerAnnual * kirchenRate) : 0;

  const lohnsteuer = lohnsteuerAnnual / 12;
  const soli       = soliAnnual / 12;
  const kirchen    = kirchenAnnual / 12;
  const taxTotal   = lohnsteuer + soli + kirchen;
  const totalDeductions = svTotal + taxTotal;
  const net        = Math.max(0, gross - totalDeductions);

  return {
    gross, net, rente, kv, pv, av, svTotal,
    lohnsteuer, soli, kirchen, taxTotal, totalDeductions,
    effectiveRate: (totalDeductions / gross) * 100,
    taxRate: (taxTotal / gross) * 100,
    svRate: (svTotal / gross) * 100,
    grossAnnual, netAnnual: net * 12,
  };
}

// ── Overtime & Shift Rates ─────────────────────────────────────────────────────
export function calcOvertime(hourlyRate: number, hours: number, premium: number) {
  const base = hourlyRate * hours;
  const bonus = base * (premium / 100);
  return { base, bonus, total: base + bonus };
}

export function calcHourlyFromMonthly(monthly: number, hoursPerWeek: number = 40) {
  const monthlyHours = (hoursPerWeek * 52) / 12;
  return monthly / monthlyHours;
}

export function calcMonthlyFromHourly(hourly: number, hoursPerWeek: number = 40) {
  return (hourly * hoursPerWeek * 52) / 12;
}

// ── Vacation Days Calculator ───────────────────────────────────────────────────
export function calcVacationBalance(
  contractDays: number,
  startDate: Date,
  usedDays: number,
  workDaysPerWeek: number = 5
): { entitled: number; used: number; remaining: number; accrualRate: number } {
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 1);
  const dayOfYear = Math.floor((now.getTime() - startOfYear.getTime()) / 86_400_000) + 1;
  const accrualRate = contractDays / 365;
  const employed = Math.max(0, (now.getTime() - Math.max(startDate.getTime(), startOfYear.getTime())) / 86_400_000);
  const entitled = Math.floor(Math.min(contractDays, accrualRate * employed));
  return { entitled, used: usedDays, remaining: Math.max(0, entitled - usedDays), accrualRate };
}

// ── Tax Classes ────────────────────────────────────────────────────────────────
export const TAX_CLASSES: TaxClass[] = [
  { id: 1, label: 'Steuerklasse I',   icon: '1️⃣', description: 'Standart sınıf',        suitable: 'Bekar, ayrılmış veya boşanmış bireyler' },
  { id: 2, label: 'Steuerklasse II',  icon: '2️⃣', description: 'Tek ebeveyn indirimi',   suitable: 'Yalnız yaşayan ebeveynler (çocuk bakım indirimi)' },
  { id: 3, label: 'Steuerklasse III', icon: '3️⃣', description: 'En düşük kesinti',       suitable: 'Evli – yüksek kazanan eş. Diğer eş Klasse V\'te olmalı' },
  { id: 4, label: 'Steuerklasse IV',  icon: '4️⃣', description: 'Eşit kesinti',           suitable: 'Evli – her iki eş de benzer maaş alıyor' },
  { id: 5, label: 'Steuerklasse V',   icon: '5️⃣', description: 'Yüksek kesinti',         suitable: 'Evli – düşük kazanan eş. Eşi Klasse III\'te olmalı' },
  { id: 6, label: 'Steuerklasse VI',  icon: '6️⃣', description: 'En yüksek kesinti',      suitable: 'İkinci veya ek iş (tüm kazançlara vergi uygulanır)' },
];

// ── German States ──────────────────────────────────────────────────────────────
export const GERMAN_STATES = [
  { code: 'BW', name: 'Baden-Württemberg', kirchenRate: 8 },
  { code: 'BY', name: 'Bayern',            kirchenRate: 8 },
  { code: 'BE', name: 'Berlin',            kirchenRate: 9 },
  { code: 'BB', name: 'Brandenburg',       kirchenRate: 9 },
  { code: 'HB', name: 'Bremen',            kirchenRate: 9 },
  { code: 'HH', name: 'Hamburg',           kirchenRate: 9 },
  { code: 'HE', name: 'Hessen',            kirchenRate: 9 },
  { code: 'MV', name: 'Mecklenburg-Vorpommern', kirchenRate: 9 },
  { code: 'NI', name: 'Niedersachsen',     kirchenRate: 9 },
  { code: 'NW', name: 'Nordrhein-Westfalen', kirchenRate: 9 },
  { code: 'RP', name: 'Rheinland-Pfalz',   kirchenRate: 9 },
  { code: 'SL', name: 'Saarland',          kirchenRate: 9 },
  { code: 'SN', name: 'Sachsen',           kirchenRate: 9 },
  { code: 'ST', name: 'Sachsen-Anhalt',    kirchenRate: 9 },
  { code: 'SH', name: 'Schleswig-Holstein', kirchenRate: 9 },
  { code: 'TH', name: 'Thüringen',         kirchenRate: 9 },
];

// ── Public Holidays 2025 ───────────────────────────────────────────────────────
export const PUBLIC_HOLIDAYS_2025 = [
  { date: '2025-01-01', name: 'Neujahrstag',               nameTR: 'Yılbaşı',               national: true  },
  { date: '2025-04-18', name: 'Karfreitag',                nameTR: 'Kutsal Cuma',           national: true  },
  { date: '2025-04-20', name: 'Ostersonntag',              nameTR: 'Paskalya Pazarı',       national: false },
  { date: '2025-04-21', name: 'Ostermontag',               nameTR: 'Paskalya Pazartesi',    national: true  },
  { date: '2025-05-01', name: 'Tag der Arbeit',            nameTR: 'İşçi Bayramı',          national: true  },
  { date: '2025-05-29', name: 'Christi Himmelfahrt',       nameTR: 'Yükseliş Günü',         national: true  },
  { date: '2025-06-08', name: 'Pfingstsonntag',            nameTR: 'Pentikost Pazarı',      national: false },
  { date: '2025-06-09', name: 'Pfingstmontag',             nameTR: 'Pentikost Pazartesi',   national: true  },
  { date: '2025-10-03', name: 'Tag der deutschen Einheit', nameTR: 'Alman Birliği Günü',    national: true  },
  { date: '2025-11-01', name: 'Allerheiligen',             nameTR: 'Azizler Günü (baz. eyaletler)', national: false },
  { date: '2025-12-25', name: '1. Weihnachtstag',          nameTR: 'Noel (1. gün)',          national: true  },
  { date: '2025-12-26', name: '2. Weihnachtstag',          nameTR: 'Noel (2. gün)',          national: true  },
];

// ── Family Benefits ────────────────────────────────────────────────────────────
export const FAMILY_BENEFITS = [
  { name: 'Kindergeld',        nameTR: 'Çocuk Parası',      amount: '€255/ay (1-2. çocuk)',   desc: 'Her çocuk için aylık devlet yardımı' },
  { name: 'Kinderfreibetrag',  nameTR: 'Çocuk Vergi İstisnası', amount: '€9.312/yıl',         desc: 'Çocuk başına vergi matrahından düşürülen tutar' },
  { name: 'Elterngeld',        nameTR: 'Ebeveyn Parası',    amount: '%65-67 net maaş',        desc: 'Doğum sonrası 12-14 ay ödenir' },
  { name: 'Elterngeld Plus',   nameTR: 'Ebeveyn Parası+',   amount: '%65-67 × ½ × 24 ay',    desc: 'Part-time çalışırken uzatılmış versiyon' },
  { name: 'Betreuungsgeld',    nameTR: 'Bakım Yardımı',     amount: 'Eyalete göre değişir',   desc: 'Kreş yerine ev bakımı seçenler için' },
  { name: 'Wohngeld',          nameTR: 'Kira Yardımı',      amount: 'Gelire/kira/şehre göre', desc: 'Düşük gelirliler için kira sübvansiyonu' },
  { name: 'BAföG',             nameTR: 'Eğitim Yardımı',    amount: '€934/ay (maks.)',        desc: 'Öğrenciler için devlet bursu/kredisi' },
  { name: 'Pflegegeld',        nameTR: 'Bakım Ödeneği',     amount: '€347-901/ay',            desc: 'Evde bakan aile üyeleri için ödeme' },
];

// ── Payroll Terminology Glossary ───────────────────────────────────────────────
export const PAYROLL_TERMS = [
  { de: 'Bruttolohn',              tr: 'Brüt Maaş',             def: 'Kesintiler yapılmadan önceki toplam maaş' },
  { de: 'Nettolohn',               tr: 'Net Maaş',              def: 'Tüm kesintiler ve vergiler sonrası ele geçen maaş' },
  { de: 'Lohnsteuer',              tr: 'Gelir Vergisi',         def: 'Maaş üzerinden kesilen gelir vergisi' },
  { de: 'Solidaritätszuschlag',    tr: 'Dayanışma Vergisi',     def: 'Almanya birliği için toplanan ek vergi (%5.5)' },
  { de: 'Kirchensteuer',           tr: 'Kilise Vergisi',        def: 'Kilise üyelerinden kesilen vergi (%8-9)' },
  { de: 'Rentenversicherung',      tr: 'Emeklilik Sigortası',   def: 'Emeklilik için ödenen zorunlu katkı (%9.3)' },
  { de: 'Krankenversicherung',     tr: 'Sağlık Sigortası',      def: 'Zorunlu sağlık sigortası katkısı (~%8.2)' },
  { de: 'Pflegeversicherung',      tr: 'Bakım Sigortası',       def: 'Uzun vadeli bakım sigortası (%1.7-2.05)' },
  { de: 'Arbeitslosenversicherung',tr: 'İşsizlik Sigortası',    def: 'İşsizlik durumunda gelir güvencesi (%1.3)' },
  { de: 'Sozialversicherung',      tr: 'Sosyal Sigorta',        def: 'Tüm zorunlu sigorta türlerinin toplamı' },
  { de: 'Steuerklasse',            tr: 'Vergi Sınıfı',          def: 'Medeni duruma göre belirlenen vergi kategorisi' },
  { de: 'Beitragsbemessungsgrenze',tr: 'Prim Tavan Sınırı',     def: 'Sigorta priminin uygulandığı maksimum maaş tavanı' },
  { de: 'Grundfreibetrag',         tr: 'Temel Vergi Muafiyeti', def: 'Vergi ödenmeyen yıllık gelir sınırı (2024: €11.604)' },
  { de: 'Steuerfreibetrag',        tr: 'Vergi İstisna Tutarı',  def: 'Vergiden muaf tutulan gelir miktarı' },
  { de: 'Werbungskosten',          tr: 'İş Giderleri',          def: 'İşle ilgili harcamalar (standart €1.230/yıl)' },
  { de: 'Entgeltumwandlung',       tr: 'Ücret Dönüşümü',        def: 'Brüt maaşın BaV\'a çevrilmesi (vergi avantajlı)' },
  { de: 'Arbeitnehmer-Sparzulage', tr: 'İşçi Tasarruf Primi',   def: 'Devletin desteklediği tasarruf planı' },
  { de: 'Betriebliche Altersvorsorge', tr: 'İşyeri Emeklilik Planı', def: 'İşveren üzerinden yapılan emeklilik tasarrufu' },
  { de: 'Lohnfortzahlung',         tr: 'Hastalık Maaşı',        def: 'Hasta olunduğunda ödenen maaş (6 haftaya kadar %100)' },
  { de: 'Urlaubsgeld',             tr: 'Tatil Parası',           def: 'İzin döneminde ödenen ek ücret veya ikramiye' },
  { de: 'Überstunden',             tr: 'Fazla Mesai',            def: 'Sözleşme saatlerinin üzerinde çalışılan süre' },
  { de: 'Tarifvertrag',            tr: 'Toplu İş Sözleşmesi',    def: 'Sendika ile yapılan toplu iş sözleşmesi' },
  { de: 'Mindestlohn',             tr: 'Asgari Ücret',           def: '2024: €12.41/saat — 2025: €12.82/saat' },
  { de: 'Jahresarbeitsentgelt',    tr: 'Yıllık Kazanç',         def: 'Bir yıllık toplam brüt gelir' },
  { de: 'Kurzarbeitergeld',        tr: 'Kısa Çalışma Ödeneği',  def: 'Kriz döneminde azaltılmış çalışma için devlet desteği' },
];

// ── Mock Payroll History (12 months) ──────────────────────────────────────────
export const MOCK_PAYROLL_HISTORY = [
  { month: 'Ağustos 2025',   short:'Ağu',  gross:4200, net:2891, tax:612, sv:697, ot:14 },
  { month: 'Temmuz 2025',    short:'Tem',  gross:4200, net:2891, tax:612, sv:697, ot:18 },
  { month: 'Haziran 2025',   short:'Haz',  gross:4200, net:2891, tax:612, sv:697, ot:10 },
  { month: 'Mayıs 2025',     short:'May',  gross:4200, net:2891, tax:612, sv:697, ot:12 },
  { month: 'Nisan 2025',     short:'Nis',  gross:4000, net:2754, tax:571, sv:675, ot:6  },
  { month: 'Mart 2025',      short:'Mar',  gross:4000, net:2754, tax:571, sv:675, ot:8  },
  { month: 'Şubat 2025',     short:'Şub',  gross:3800, net:2618, tax:527, sv:655, ot:4  },
  { month: 'Ocak 2025',      short:'Oca',  gross:3800, net:2618, tax:527, sv:655, ot:9  },
  { month: 'Aralık 2024',    short:'Ara',  gross:3800, net:2618, tax:527, sv:655, ot:22 },
  { month: 'Kasım 2024',     short:'Kas',  gross:3800, net:2618, tax:527, sv:655, ot:7  },
  { month: 'Ekim 2024',      short:'Eki',  gross:3600, net:2484, tax:490, sv:626, ot:5  },
  { month: 'Eylül 2024',     short:'Eyl',  gross:3600, net:2484, tax:490, sv:626, ot:3  },
];

// ── Mock News Feed ─────────────────────────────────────────────────────────────
export const MOCK_NEWS = [
  { id:1,  title:'Asgari ücret 2025\'te €12,82\'ye yükseldi',              source:'Bundesregierung',  date:'1 Oca 2025',  tag:'Asgari Ücret', tagColor:'bg-emerald-100 text-emerald-700' },
  { id:2,  title:'Grundfreibetrag 2025: Vergi muafiyeti €12.096\'ya çıktı', source:'Bundesfinanzministerium', date:'1 Oca 2025', tag:'Vergi',       tagColor:'bg-blue-100 text-blue-700'     },
  { id:3,  title:'Kindergeld 2025\'te aylık €255 olarak sabit kaldı',       source:'Familienkasse',   date:'15 Oca 2025', tag:'Kindergeld',   tagColor:'bg-pink-100 text-pink-700'     },
  { id:4,  title:'Elterngeld reformu: Yeni ebeveyn parası kuralları',       source:'BMFSFJ',          date:'20 Şub 2025', tag:'Elterngeld',   tagColor:'bg-purple-100 text-purple-700' },
  { id:5,  title:'Rentenversicherung 2025: Prim oranı %18,6\'da sabit',     source:'DRV',             date:'1 Mar 2025',  tag:'Emeklilik',    tagColor:'bg-amber-100 text-amber-700'   },
  { id:6,  title:'Çalışma yasasında önemli değişiklik: Uzaktan çalışma hakkı', source:'BMAS',       date:'15 Mar 2025', tag:'İş Hukuku',    tagColor:'bg-sky-100 text-sky-700'       },
  { id:7,  title:'Steuererklärung son tarihi: 2 Haziran 2025',              source:'Finanzamt',       date:'10 Nis 2025', tag:'Vergi İadesi', tagColor:'bg-orange-100 text-orange-700' },
  { id:8,  title:'Bürgergeld 2025: Aylık €563\'e yükseltildi',              source:'Bundesagentur',   date:'1 May 2025',  tag:'Sosyal Yardım',tagColor:'bg-rose-100 text-rose-700'     },
];

// ── Guides / Rehberler ─────────────────────────────────────────────────────────
export const GUIDES = [
  { id:1,  title:'Steuerklasse 1-6: Hangisi Size Uygun?',       category:'Vergi',        readMin:5,  icon:'📊' },
  { id:2,  title:'Vergi İadesi (Steuererklärung) Nasıl Yapılır?',category:'Vergi',       readMin:8,  icon:'💸' },
  { id:3,  title:'Kindergeld Başvurusu: Adım Adım Rehber',       category:'Aile',        readMin:6,  icon:'👶' },
  { id:4,  title:'Elterngeld: Ebeveyn Parası Hesaplama',         category:'Aile',        readMin:7,  icon:'👨‍👩‍👧' },
  { id:5,  title:'Arbeitslosengeld I (ALG I): Kimler Alabilir?', category:'İşsizlik',    readMin:5,  icon:'📋' },
  { id:6,  title:'Bürgergeld (ALG II): Başvuru Koşulları',       category:'Sosyal',      readMin:6,  icon:'🏛️' },
  { id:7,  title:'Rente: Almanya Emeklilik Sistemi Rehberi',     category:'Emeklilik',   readMin:9,  icon:'🏖️' },
  { id:8,  title:'Krankenversicherung: Sağlık Sigortası Seçimi', category:'Sağlık',      readMin:7,  icon:'🏥' },
  { id:9,  title:'Fazla Mesai (Überstunden) Hakları ve Ücretler',category:'İş Hukuku',  readMin:4,  icon:'⏰' },
  { id:10, title:'Yıllık İzin Hakkı: Mindesturlaub Hesaplama',  category:'İzin',        readMin:4,  icon:'📅' },
];

// ── FAQ ─────────────────────────────────────────────────────────────────────────
export const FAQ_ITEMS = [
  { q:'Vergi iadem ne zaman yatar?',        a:'Steuererklärung\'ı gönderdikten sonra ortalama 4-6 hafta içinde iade yapılır. ELSTER üzerinden gönderdiyseniz 2-3 haftaya da düşebilir.' },
  { q:'Hangi Steuerklasse bana uygun?',     a:'Bekarlar için Klasse I, tek ebeveynler için Klasse II, evliler için maaş durumuna göre Klasse III/IV veya III/V kombinasyonu uygundur.' },
  { q:'Fazla mesai nasıl hesaplanır?',      a:'Yasal düzenlemeye göre saatlik ücretinizin %25 fazlası ödenir. Gece (23:00-06:00) %25, pazar %50, resmi tatil %125 zam uygulanır.' },
  { q:'İzin param nasıl hesaplanır?',       a:'Aylık brüt maaşınız ÷ 21.75 (ortalama iş günü) × izin günü sayısı formülüyle hesaplanır. Bazı iş sözleşmelerinde ek izin parası da öngörülür.' },
  { q:'Çocuk param (Kindergeld) ne zaman başlar?', a:'Başvuruyu Familienkasse\'ye yaptıktan sonra geriye dönük maksimum 6 ay ödenir. Çocuğun doğumundan itibaren başvurmanız önerilir.' },
  { q:'Net maaşımı nasıl artırabilirim?',   a:'Steuerklasse optimizasyonu, betriebliche Altersvorsorge (BaV), Werbungskosten beyanı ve serbest çalışma giderleri vergi yükünüzü düşürebilir.' },
];

// ── Cost of Living Data (German Cities) ───────────────────────────────────────
export const COST_OF_LIVING = [
  { city: 'München',    rent1br: 1650, groceries: 380, transport: 57.80, gym: 42, total: 2350 },
  { city: 'Frankfurt',  rent1br: 1350, groceries: 350, transport: 86.00, gym: 38, total: 2050 },
  { city: 'Hamburg',    rent1br: 1250, groceries: 340, transport: 109.00, gym: 36, total: 1980 },
  { city: 'Berlin',     rent1br: 1150, groceries: 330, transport: 86.00, gym: 32, total: 1820 },
  { city: 'Stuttgart',  rent1br: 1300, groceries: 355, transport: 78.00, gym: 38, total: 1960 },
  { city: 'Köln',       rent1br: 1100, groceries: 320, transport: 102.00, gym: 34, total: 1760 },
  { city: 'Düsseldorf', rent1br: 1200, groceries: 335, transport: 102.00, gym: 36, total: 1870 },
  { city: 'Nürnberg',   rent1br: 950,  groceries: 300, transport: 63.00, gym: 28, total: 1510 },
];
