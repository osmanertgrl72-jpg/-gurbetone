// ── Kids & Family Data for GurbetOne ─────────────────────────────────────────

// ── Activities ────────────────────────────────────────────────────────────────
export const ACTIVITIES = [
  { id:1,  title:"Deutsches Museum Münih",          city:"München",  type:"Müze",           age:"5+",   price:"€7 çocuk",  emoji:"🔬", open:"9:00-17:00" },
  { id:2,  title:"Zoo Frankfurt",                   city:"Frankfurt", type:"Hayvanat Bahçesi",age:"0+", price:"€10 çocuk", emoji:"🦁", open:"9:00-18:00" },
  { id:3,  title:"Sea Life München",                city:"München",  type:"Aquarium",        age:"2+",   price:"€15 çocuk", emoji:"🐠", open:"10:00-17:00"},
  { id:4,  title:"Miniatur Wunderland Hamburg",     city:"Hamburg",  type:"Müze",            age:"4+",   price:"€13 çocuk", emoji:"🚂", open:"9:30-18:00" },
  { id:5,  title:"LEGOLAND Deutschland",            city:"Günzburg", type:"Eğlence Parkı",   age:"3+",   price:"€49 çocuk", emoji:"🧱", open:"10:00-18:00"},
  { id:6,  title:"Europa-Park Rust",                city:"Rust",     type:"Eğlence Parkı",   age:"4+",   price:"€47 çocuk", emoji:"🎢", open:"9:00-18:00" },
  { id:7,  title:"Olympiapark München Spielplatz",  city:"München",  type:"Oyun Alanı",      age:"0+",   price:"Ücretsiz",  emoji:"🛝", open:"Gün boyu"   },
  { id:8,  title:"KidzCity Dortmund",               city:"Dortmund", type:"Kapalı Oyun",     age:"1-12", price:"€12 çocuk", emoji:"🎠", open:"10:00-19:00"},
  { id:9,  title:"Stadtpark Hamburg Spielplatz",    city:"Hamburg",  type:"Oyun Alanı",      age:"0+",   price:"Ücretsiz",  emoji:"🌳", open:"Gün boyu"   },
  { id:10, title:"Sealife Berlin",                  city:"Berlin",   type:"Aquarium",        age:"2+",   price:"€14 çocuk", emoji:"🦈", open:"10:00-18:00"},
];

export const WEEKEND_EVENTS = [
  { title:"Pazar Sabahı Pijama Tiyatrosu",       city:"München",  date:"Her Pazar",     age:"3-8",  emoji:"🎭" },
  { title:"Çocuk Korosu Almanca Şarkılar",       city:"Berlin",   date:"Her Cumartesi", age:"6-12", emoji:"🎵" },
  { title:"Küçük Ressamlar Atölyesi",            city:"Frankfurt",date:"Her Pazar",     age:"4-10", emoji:"🎨" },
  { title:"Bilim Festivali Çocuk Günleri",       city:"Hamburg",  date:"Ağustos 2025",  age:"5-14", emoji:"🧪" },
  { title:"Türk Kültür Şenliği — Çocuk Alanı",  city:"Köln",     date:"Eylül 2025",    age:"0+",   emoji:"🇹🇷" },
];

// ── Doctors ───────────────────────────────────────────────────────────────────
export const DOCTORS = [
  { id:1,  name:"Dr. Ayşe Yıldız",          spec:"Kinderärztin",     city:"München",  lang:"TR/DE/EN", phone:"+49 89 1234567",  rating:4.9, wait:"2 Hafta" },
  { id:2,  name:"Dr. Mehmet Kaya",           spec:"Kinderarzt",       city:"Berlin",   lang:"TR/DE",    phone:"+49 30 9876543",  rating:4.8, wait:"1 Hafta" },
  { id:3,  name:"Dr. Fatma Çelik",           spec:"Kinderärztin",     city:"Frankfurt",lang:"TR/DE/AR", phone:"+49 69 5551234",  rating:4.7, wait:"3 Hafta" },
  { id:4,  name:"Dr. Hasan Demir",           spec:"Kinderarzt",       city:"Stuttgart",lang:"TR/DE",    phone:"+49 711 2223344", rating:4.6, wait:"10 Gün"  },
  { id:5,  name:"Dr. Zeynep Arslan",         spec:"Kinderärztin",     city:"Köln",     lang:"TR/DE/EN", phone:"+49 221 3344556", rating:4.9, wait:"1 Hafta" },
  { id:6,  name:"Kinderklinik München LMU",  spec:"Hastane — Acil",   city:"München",  lang:"DE/EN",    phone:"112 / +49 89 4400",rating:5.0,wait:"Acil"    },
  { id:7,  name:"Charité Kinder-Notfall",    spec:"Hastane — Acil",   city:"Berlin",   lang:"DE/EN",    phone:"112 / +49 30 450", rating:5.0,wait:"Acil"    },
];

export const PHARMACIES = [
  { name:"Nöbetçi Eczane Hattı",   phone:"0800 00 22 833", note:"7/24 ücretsiz",         emoji:"🏥" },
  { name:"Acil Eczane Bulma",       phone:"116 117",        note:"Genel tıp danışma hattı",emoji:"💊" },
  { name:"Notarzt (Ambulans)",      phone:"112",            note:"Hayati tehlike durumu",  emoji:"🚑" },
  { name:"Giftnotruf (Zehirlenme)", phone:"030 19240",      note:"Zehirlenme — Berlin",    emoji:"⚠️" },
];

// ── Education ─────────────────────────────────────────────────────────────────
export const KITAS = [
  { name:"AWO Kita Regenbogen",  city:"München",  slots:true,  lang:"DE/TR", age:"1-6", fee:"€200-400/ay" },
  { name:"DRK Kita Sonnenschein",city:"Berlin",   slots:true,  lang:"DE",    age:"2-6", fee:"Ücretsiz*"   },
  { name:"Türkischer Kita e.V.", city:"Frankfurt",slots:false, lang:"TR/DE", age:"0-6", fee:"€150-300/ay" },
  { name:"Kita Mozaik",          city:"Köln",     slots:true,  lang:"TR/DE", age:"1-6", fee:"Gelire göre" },
];

export const EDUCATION_GUIDES = [
  { title:"Kita/Krippe Nasıl Bulunur?",         category:"Kita",   readMin:5,  emoji:"🏫" },
  { title:"Okul Kayıt Süreci — Türk Ailelere",  category:"Okul",   readMin:7,  emoji:"📝" },
  { title:"Almanca B1 Kursu — Ücretsiz Seçenekler",category:"Dil", readMin:4,  emoji:"🗣️" },
  { title:"Gymnasium mu, Realschule mi?",        category:"Okul",   readMin:6,  emoji:"🎓" },
  { title:"Deutsch als Zweitsprache (DaZ)",      category:"Dil",    readMin:5,  emoji:"📖" },
  { title:"Nachhilfe (Özel Ders) Nerede Bulunur?",category:"Okul",  readMin:4,  emoji:"✏️" },
  { title:"BAföG — Öğrenci Burs Başvurusu",      category:"Üniversite",readMin:6,emoji:"💶"},
  { title:"Dual Ausbildung — Meslek Eğitimi",    category:"Meslek", readMin:8,  emoji:"🔧" },
];

// ── Family Benefits ───────────────────────────────────────────────────────────
export const FAMILY_BENEFITS_KIDS = [
  {
    name:"Kindergeld",
    amount:"€255/ay",
    description:"Her çocuk için aylık devlet katkısı. 18 yaş altı otomatik, 25 yaşa kadar öğrenim/eğitim şartıyla.",
    apply:"Familienkasse (telefonla veya online)",
    docs:["Doğum belgesi", "Oturma izni", "Banka hesabı", "Kimlik"],
    emoji:"👶", color:"bg-pink-50 border-pink-200",
  },
  {
    name:"Elterngeld",
    amount:"€300-1.800/ay",
    description:"Doğum sonrası 12-14 ay. Maaşınızın %65-67'si kadar. Eşler paylaşırsa +2 ay bonus.",
    apply:"Elterngeldstelle — bulunduğunuz eyalet",
    docs:["Gelir belgesi (12 ay)", "Doğum belgesi", "İşveren yazısı"],
    emoji:"🤱", color:"bg-purple-50 border-purple-200",
  },
  {
    name:"Kinderzuschlag",
    amount:"Max €292/ay/çocuk",
    description:"Düşük gelirli aileler için ek destek. Kindergeld'e ek olarak ödenir.",
    apply:"Familienkasse online veya yazılı",
    docs:["Gelir belgesi", "Kira sözleşmesi", "Kindergeld bildirimi"],
    emoji:"💰", color:"bg-amber-50 border-amber-200",
  },
  {
    name:"Betreuungsgeld / Bildungspaket",
    amount:"€15-150/çocuk",
    description:"Okul malzemeleri, spor kulübü ve müzik dersleri için Bildungspaket desteği.",
    apply:"Jobcenter veya Sozialamt",
    docs:["ALG-II / Bürgergeld bildirimi", "Okul kaydı"],
    emoji:"🎒", color:"bg-blue-50 border-blue-200",
  },
  {
    name:"Mutterschaftsgeld",
    amount:"Maaşın %100'ü",
    description:"Doğumdan 6 hafta önce - 8 hafta sonra. İşveren + Krankenkasse karşılar.",
    apply:"Krankenkasse ve işverenine bildir",
    docs:["Hamilelik raporu", "Doğum tarihi belgesi"],
    emoji:"🏥", color:"bg-rose-50 border-rose-200",
  },
];

// ── Knowledge Center ──────────────────────────────────────────────────────────
export const VACCINE_SCHEDULE = [
  { age:"6. hafta",   vaccines:["Rotavirüs (oral)"],                           mandatory:false },
  { age:"2. ay",      vaccines:["6'lı karma (DTaP-IPV-Hib-HepB)","Pneumokok","Rotavirüs"], mandatory:true },
  { age:"3. ay",      vaccines:["6'lı karma (2.doz)","Rotavirüs (3.doz)"],    mandatory:true },
  { age:"4. ay",      vaccines:["6'lı karma (3.doz)","Pneumokok","Meningokok B"],mandatory:true},
  { age:"11-14. ay",  vaccines:["Auffrischung: 6'lı karma","MMR","Varizella","Pneumokok"], mandatory:true },
  { age:"15-23. ay",  vaccines:["Hepatit A (2 doz)","FSME (risk bölgesi)"],    mandatory:false },
  { age:"5-6. yaş",   vaccines:["DTaP-IPV Hatırlatma","MMR 2.doz"],            mandatory:true },
  { age:"9-14. yaş",  vaccines:["HPV (kız ve erkek çocuklar)","MenACWY"],      mandatory:true },
  { age:"Yıllık",     vaccines:["Grip aşısı (grip sezonu öncesi)"],            mandatory:false },
];

export const HEALTH_GUIDES = [
  { title:"Almanya'da Çocuk Sağlığı: U1-U9 Muayeneleri", emoji:"🩺", readMin:5 },
  { title:"Ateş, İshal, Kusma: Ne Zaman Hastaneye?",      emoji:"🤒", readMin:4 },
  { title:"Çocuk Alerjileri — Teşhis ve Tedavi",          emoji:"🌸", readMin:6 },
  { title:"Diş Sağlığı: Bebek Dişlerinden Kalıcılara",   emoji:"🦷", readMin:4 },
  { title:"Uyku Düzeni — Yaşa Göre Öneriler",             emoji:"😴", readMin:3 },
  { title:"Beslenme: Bebekten Okul Çağına",               emoji:"🥗", readMin:5 },
];

export const KIDS_FAQ = [
  { q:"Çocuğumu Kita'ya nasıl kaydettiririm?",    a:"KitaFinder veya Wunschkita.de üzerinden şehrinizde yer arayabilirsiniz. Doğumdan sonra hemen başvurun; liste uzun olabilir. Türkçe konuşan Kita için arayın veya AWO ve DRK gibi kurumları deneyin." },
  { q:"Kindergeld ne zaman başlar?",               a:"Çocuğun doğumundan itibaren hak kazanırsınız. Başvuru Familienkasse'ye yapılır; onaylı ise doğum gününe kadar geriye dönük ödeme yapılır (max 6 ay)." },
  { q:"Türkçe doktor nasıl bulurum?",              a:"jameda.de veya doctolib.de üzerinden 'türkisch sprechend' filtresini kullanabilirsiniz. GurbetOne Doktorlar sekmesinde listelenen uzmanlar Türkçe hizmet vermektedir." },
  { q:"Çocuğum okul çağına geldi, nasıl kaydettiririm?",a:"İkametinizin bulunduğu okul çevresindeki Grundschule'ye başvurursunuz. Oturma izni, doğum belgesi ve aşı kartı gereklidir. Okul başlamadan 1 yıl önce kayıt dönemi başlar." },
  { q:"Elterngeld için son başvuru tarihi nedir?", a:"Elterngeld başvurusu geriye dönük maksimum 3 ay için yapılabilir. Doğumdan sonra mümkün olduğunca erken başvurmanız önerilir." },
  { q:"Çocuğum hasta, Türkçe acil yardım alabilir miyim?",a:"112'yi aradığınızda tercüman talep edebilirsiniz. Büyük şehirlerdeki kliniklerde Türkçe konuşan personel bulunabilir. GurbetOne'daki Türkçe doktor listesini kullanabilirsiniz." },
];

export const USEFUL_LINKS = [
  { title:"Familienkasse — Kindergeld Başvurusu",     url:"https://www.arbeitsagentur.de/familie-und-kinder",      emoji:"🏛️" },
  { title:"BMFSFJ — Elterngeld Hesaplama",             url:"https://www.bmfsfj.de/bmfsfj/themen/familie/familienleistungen",emoji:"👨‍👩‍👧" },
  { title:"Kinder- und Jugendtelefon (Çocuk Hattı)",  url:"tel:0800 111 0 333",                                   emoji:"📞" },
  { title:"Kinderarzt Bul — jameda.de",                url:"https://www.jameda.de",                                emoji:"👨‍⚕️" },
  { title:"Kita Bul — KitaFinder",                     url:"https://www.kitafinder.de",                            emoji:"🏫" },
  { title:"Schuleinschreibung — KMK",                  url:"https://www.kmk.org",                                  emoji:"🎓" },
];
