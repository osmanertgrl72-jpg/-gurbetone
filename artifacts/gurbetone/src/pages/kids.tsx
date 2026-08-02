import React, { useState } from "react";
import { Link } from "wouter";
import {
  ChevronLeft, ChevronRight, Phone, MapPin, Star, Clock,
  ExternalLink, BookOpen, Shield, AlertCircle, CheckCircle,
  Search, Calendar, Baby, GraduationCap, Heart, Stethoscope,
} from "lucide-react";
import {
  ACTIVITIES, WEEKEND_EVENTS, DOCTORS, PHARMACIES,
  KITAS, EDUCATION_GUIDES, FAMILY_BENEFITS_KIDS,
  VACCINE_SCHEDULE, HEALTH_GUIDES, KIDS_FAQ, USEFUL_LINKS,
} from "@/data/kids";

// ── Helpers ───────────────────────────────────────────────────────────────────
type TabId = "etkinlik"|"doktor"|"egitim"|"destek"|"bilgi";
const TABS: { id: TabId; icon: string; label: string }[] = [
  { id:"etkinlik", icon:"🎠", label:"Etkinlik"  },
  { id:"doktor",   icon:"🩺", label:"Doktorlar" },
  { id:"egitim",   icon:"🎓", label:"Eğitim"    },
  { id:"destek",   icon:"💶", label:"Destekler" },
  { id:"bilgi",    icon:"📚", label:"Bilgi"     },
];

const ACTIVITY_TYPES = ["Tümü","Müze","Hayvanat Bahçesi","Aquarium","Eğlence Parkı","Oyun Alanı","Kapalı Oyun"];

// ── Tab: Etkinlikler ──────────────────────────────────────────────────────────
function ActivitiesTab() {
  const [filter, setFilter] = useState("Tümü");
  const [search, setSearch] = useState("");

  const visible = ACTIVITIES.filter(a => {
    const matchType  = filter === "Tümü" || a.type === filter;
    const matchSearch = a.title.toLowerCase().includes(search.toLowerCase()) ||
                        a.city.toLowerCase().includes(search.toLowerCase());
    return matchType && matchSearch;
  });

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"/>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Etkinlik veya şehir ara..."
          className="w-full pl-10 pr-4 py-3 bg-muted rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-400"/>
      </div>

      {/* Type filters */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 scrollbar-hide">
        {ACTIVITY_TYPES.map(t=>(
          <button key={t} onClick={()=>setFilter(t)}
            className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${filter===t ? "bg-pink-500 text-white shadow-md" : "bg-muted text-muted-foreground hover:text-foreground"}`}>
            {t}
          </button>
        ))}
      </div>

      {/* Activity cards */}
      <div className="space-y-3">
        {visible.map(a=>(
          <div key={a.id} className="bg-card border rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex gap-3 items-start">
              <div className="w-12 h-12 rounded-2xl bg-pink-50 flex items-center justify-center text-2xl shrink-0">{a.emoji}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-extrabold text-sm leading-snug">{a.title}</p>
                  <span className="shrink-0 text-[10px] font-bold bg-pink-100 text-pink-700 px-2 py-0.5 rounded-full">{a.type}</span>
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1.5 text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1"><MapPin className="w-3 h-3"/>{a.city}</span>
                  <span className="flex items-center gap-1"><Baby className="w-3 h-3"/>Yaş: {a.age}</span>
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3"/>{a.open}</span>
                </div>
                <div className="flex items-center justify-between mt-2.5">
                  <span className="text-xs font-bold text-emerald-600">{a.price}</span>
                  <a href={`https://maps.google.com/?q=${encodeURIComponent(a.title+' '+a.city)}`}
                    target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-1 text-[11px] font-bold text-primary bg-primary/8 px-2.5 py-1 rounded-lg hover:bg-primary/15 transition-colors">
                    <MapPin className="w-3 h-3"/>Yol Tarifi
                  </a>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Weekend events */}
      <div>
        <p className="text-sm font-extrabold mb-3 flex items-center gap-2"><Calendar className="w-4 h-4 text-pink-500"/> Hafta Sonu Etkinlikleri</p>
        <div className="space-y-2">
          {WEEKEND_EVENTS.map((e,i)=>(
            <div key={i} className="bg-card border rounded-2xl p-3.5 flex items-center gap-3 shadow-sm">
              <span className="text-2xl">{e.emoji}</span>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm line-clamp-1">{e.title}</p>
                <div className="flex gap-3 text-[11px] text-muted-foreground mt-0.5">
                  <span>{e.city}</span><span>·</span><span>{e.date}</span><span>·</span><span>Yaş {e.age}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Tab: Doktorlar ────────────────────────────────────────────────────────────
function DoctorsTab() {
  return (
    <div className="space-y-5">
      {/* Emergency strip */}
      <div className="rounded-2xl p-4 flex items-center gap-3" style={{background:"linear-gradient(135deg,#DC2626,#EF4444)"}}>
        <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center shrink-0">
          <AlertCircle className="w-5 h-5 text-white"/>
        </div>
        <div className="flex-1">
          <p className="font-extrabold text-white text-sm">Hayati Tehlike → 112</p>
          <p className="text-white/80 text-xs">Ambulans · Nöbetçi doktor: 116 117</p>
        </div>
        <a href="tel:112" className="bg-white text-red-600 font-extrabold text-sm px-3.5 py-2 rounded-xl shrink-0">Ara</a>
      </div>

      {/* Turkish-speaking doctors */}
      <div>
        <p className="text-sm font-extrabold mb-3 flex items-center gap-2"><Stethoscope className="w-4 h-4 text-blue-500"/>Türkçe Konuşan Çocuk Doktorları</p>
        <div className="space-y-3">
          {DOCTORS.filter(d=>d.lang.includes("TR")).map(d=>(
            <div key={d.id} className="bg-card border rounded-2xl shadow-sm overflow-hidden">
              <div className="p-4">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <p className="font-extrabold text-sm">{d.name}</p>
                  <div className="flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-lg shrink-0">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400"/>
                    <span className="text-[11px] font-extrabold text-amber-700">{d.rating}</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1"><Stethoscope className="w-3 h-3"/>{d.spec}</span>
                  <span className="flex items-center gap-1"><MapPin className="w-3 h-3"/>{d.city}</span>
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3"/>Bekleme: {d.wait}</span>
                </div>
                <div className="flex items-center gap-2 mt-1.5">
                  {d.lang.split("/").map(l=>(
                    <span key={l} className="text-[9px] font-extrabold bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded-full">{l}</span>
                  ))}
                </div>
              </div>
              <div className="flex border-t">
                <a href={`tel:${d.phone}`} className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold text-primary hover:bg-primary/5 transition-colors border-r">
                  <Phone className="w-3.5 h-3.5"/>Ara
                </a>
                <a href={`https://maps.google.com/?q=${encodeURIComponent(d.name+' '+d.city)}`}
                  target="_blank" rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold text-emerald-600 hover:bg-emerald-50 transition-colors">
                  <MapPin className="w-3.5 h-3.5"/>Yol Tarifi
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Acil & Eczane */}
      <div>
        <p className="text-sm font-extrabold mb-3 flex items-center gap-2"><Shield className="w-4 h-4 text-red-500"/>Acil & Eczane Bilgileri</p>
        <div className="grid grid-cols-2 gap-2">
          {PHARMACIES.map((p,i)=>(
            <a key={i} href={p.phone.startsWith("0")||p.phone.startsWith("1") ? `tel:${p.phone}` : "#"}
              className="bg-card border rounded-2xl p-3.5 shadow-sm hover:shadow-md transition-shadow">
              <span className="text-2xl block mb-2">{p.emoji}</span>
              <p className="font-bold text-xs leading-snug mb-1">{p.name}</p>
              <p className="text-[11px] font-extrabold text-primary">{p.phone}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">{p.note}</p>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Tab: Eğitim ───────────────────────────────────────────────────────────────
function EducationTab() {
  return (
    <div className="space-y-5">
      {/* Kita finder */}
      <div>
        <p className="text-sm font-extrabold mb-3 flex items-center gap-2"><span className="text-base">🏫</span>Yakındaki Kita / Krippe</p>
        <div className="space-y-3">
          {KITAS.map((k,i)=>(
            <div key={i} className="bg-card border rounded-2xl p-4 shadow-sm">
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <p className="font-extrabold text-sm">{k.name}</p>
                <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${k.slots ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-600"}`}>
                  {k.slots ? "Yer Var" : "Dolu"}
                </span>
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
                <span className="flex items-center gap-1"><MapPin className="w-3 h-3"/>{k.city}</span>
                <span className="flex items-center gap-1"><Baby className="w-3 h-3"/>Yaş: {k.age}</span>
                <span className="flex items-center gap-1"><span>💶</span>{k.fee}</span>
              </div>
              <div className="flex items-center gap-1.5 mt-2">
                {k.lang.split("/").map(l=>(
                  <span key={l} className="text-[9px] font-extrabold bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded-full">{l}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
        <a href="https://www.kitafinder.de" target="_blank" rel="noopener noreferrer"
          className="w-full mt-3 flex items-center justify-center gap-2 py-3 border-2 border-dashed border-primary/30 rounded-2xl text-sm font-bold text-primary hover:border-primary/60 transition-colors">
          <ExternalLink className="w-4 h-4"/>KitaFinder.de'de Ara
        </a>
      </div>

      {/* Education guides */}
      <div>
        <p className="text-sm font-extrabold mb-3 flex items-center gap-2"><GraduationCap className="w-4 h-4 text-indigo-500"/>Eğitim Rehberleri</p>
        <div className="space-y-2">
          {EDUCATION_GUIDES.map((g,i)=>(
            <div key={i} className="bg-card border rounded-2xl p-3.5 flex items-center gap-3 shadow-sm hover:shadow-md transition-shadow cursor-pointer group">
              <span className="text-xl shrink-0">{g.emoji}</span>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm group-hover:text-primary transition-colors line-clamp-1">{g.title}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[10px] font-bold bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded-full">{g.category}</span>
                  <span className="text-[10px] text-muted-foreground">{g.readMin} dk</span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0"/>
            </div>
          ))}
        </div>
      </div>

      {/* German education system */}
      <div className="bg-indigo-50 dark:bg-indigo-900/10 rounded-2xl p-4 border border-indigo-100">
        <p className="font-extrabold text-sm mb-3">🇩🇪 Almanya Eğitim Sistemi</p>
        {[
          {step:"0-6 yaş",  name:"Kita / Krippe",   desc:"Kreş ve anaokulu"},
          {step:"6-10 yaş", name:"Grundschule",      desc:"İlkokul (4 yıl)"},
          {step:"10-16 yaş",name:"Hauptschule / Realschule",desc:"Ortaokul"},
          {step:"10-18/19", name:"Gymnasium",        desc:"Lise → Abitur"},
          {step:"18+ yaş",  name:"Ausbildung / Uni", desc:"Meslek okulu veya üniversite"},
        ].map((s,i)=>(
          <div key={i} className="flex items-center gap-3 py-2 border-b border-indigo-100 last:border-0">
            <div className="w-16 text-[10px] font-extrabold text-indigo-600 shrink-0">{s.step}</div>
            <div>
              <p className="font-bold text-xs">{s.name}</p>
              <p className="text-[10px] text-muted-foreground">{s.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Tab: Aile Destekleri ──────────────────────────────────────────────────────
function SupportTab() {
  const [open, setOpen] = useState<number|null>(null);
  return (
    <div className="space-y-4">
      <p className="text-[11px] text-muted-foreground">Almanya'da çocuklu ailelere sunulan devlet destekleri</p>

      {/* Benefit cards */}
      {FAMILY_BENEFITS_KIDS.map((b,i)=>(
        <div key={i} className={`border rounded-2xl shadow-sm overflow-hidden ${b.color}`}>
          <button className="w-full p-4 text-left" onClick={()=>setOpen(open===i?null:i)}>
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{b.emoji}</span>
                <div>
                  <p className="font-extrabold text-sm">{b.name}</p>
                  <p className="text-base font-extrabold text-primary mt-0.5">{b.amount}</p>
                </div>
              </div>
              <div className={`w-6 h-6 rounded-full bg-white/70 flex items-center justify-center transition-transform ${open===i?"rotate-90":""}`}>
                <ChevronRight className="w-3.5 h-3.5"/>
              </div>
            </div>
          </button>
          {open===i && (
            <div className="px-4 pb-4 border-t border-white/50 bg-white/40 pt-3 space-y-3">
              <p className="text-sm text-foreground/80 leading-relaxed">{b.description}</p>
              <div>
                <p className="text-[11px] font-extrabold text-muted-foreground uppercase tracking-wider mb-2">Gerekli Belgeler</p>
                <div className="space-y-1">
                  {b.docs.map((d,j)=>(
                    <div key={j} className="flex items-center gap-2 text-xs">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0"/>
                      <span>{d}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-white/60 rounded-xl p-3">
                <p className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-wider mb-1">Başvuru Yeri</p>
                <p className="text-xs font-bold">{b.apply}</p>
              </div>
            </div>
          )}
        </div>
      ))}

      {/* Total potential */}
      <div className="rounded-2xl p-4" style={{background:"linear-gradient(135deg,#0A1628,#1B3A7A)"}}>
        <p className="text-white/70 text-xs mb-1">Aylık Toplam Potansiyel Destek</p>
        <p className="text-3xl font-extrabold text-white mb-1">~€800+</p>
        <p className="text-white/60 text-xs">Kindergeld + Elterngeld + Kinderzuschlag birlikte alınabilir</p>
        <div className="h-0.5 my-3 bg-white/10"/>
        <p className="text-secondary text-xs font-bold">💡 Başvurularınızı ne kadar erken yaparsanız, o kadar az para kaybedersiniz.</p>
      </div>
    </div>
  );
}

// ── Tab: Bilgi Merkezi ────────────────────────────────────────────────────────
function KnowledgeTab() {
  const [subTab, setSubTab] = useState<"asitakvim"|"saglik"|"sss"|"linkler">("asitakvim");
  const [openFaq, setOpenFaq] = useState<number|null>(null);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-4 gap-1.5">
        {([
          {id:"asitakvim",icon:"💉",label:"Aşı"},
          {id:"saglik",   icon:"🩺",label:"Sağlık"},
          {id:"sss",      icon:"❓",label:"SSS"},
          {id:"linkler",  icon:"🔗",label:"Linkler"},
        ] as {id:typeof subTab;icon:string;label:string}[]).map(b=>(
          <button key={b.id} onClick={()=>setSubTab(b.id)}
            className={`py-2.5 rounded-xl text-[11px] font-bold transition-all flex flex-col items-center gap-0.5 ${subTab===b.id?"bg-primary text-primary-foreground shadow":"bg-muted text-muted-foreground"}`}>
            <span className="text-base">{b.icon}</span>{b.label}
          </button>
        ))}
      </div>

      {subTab==="asitakvim" && (
        <div className="space-y-2">
          <p className="text-[11px] text-muted-foreground">STIKO (Robert Koch Institut) önerilen aşı takvimi</p>
          {VACCINE_SCHEDULE.map((v,i)=>(
            <div key={i} className={`border rounded-2xl p-3.5 shadow-sm ${v.mandatory?"bg-card":"bg-muted/40"}`}>
              <div className="flex items-center justify-between mb-2">
                <p className="font-extrabold text-sm text-primary">{v.age}</p>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${v.mandatory?"bg-blue-100 text-blue-700":"bg-muted text-muted-foreground"}`}>
                  {v.mandatory?"Zorunlu":"Tavsiye"}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {v.vaccines.map((vax,j)=>(
                  <span key={j} className="text-[11px] bg-white border rounded-lg px-2 py-0.5 font-medium">{vax}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {subTab==="saglik" && (
        <div className="space-y-3">
          <p className="text-[11px] text-muted-foreground">Çocuk sağlığı hakkında kapsamlı rehberler</p>
          {HEALTH_GUIDES.map((g,i)=>(
            <div key={i} className="bg-card border rounded-2xl p-4 flex items-center gap-3 shadow-sm hover:shadow-md transition-shadow cursor-pointer group">
              <span className="text-2xl shrink-0">{g.emoji}</span>
              <div className="flex-1">
                <p className="font-bold text-sm group-hover:text-primary transition-colors">{g.title}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">{g.readMin} dakika okuma</p>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0"/>
            </div>
          ))}
          {/* U-Untersuchungen */}
          <div className="bg-blue-50 dark:bg-blue-900/10 rounded-2xl p-4 border border-blue-100">
            <p className="font-extrabold text-sm mb-2">🩺 U1–U9 Muayeneleri</p>
            <p className="text-xs text-muted-foreground leading-relaxed">Almanya'da çocuklar U1'den U9'a kadar belirlenmiş kontrol muayenelerinden geçer. Bu muayeneler Krankenkasse tarafından tamamen ücretsiz karşılanır.</p>
            <div className="grid grid-cols-3 gap-1.5 mt-3">
              {["U1 Doğum","U2 3-10.gün","U3 4-5.hafta","U4 3-4.ay","U5 6-7.ay","U6 10-12.ay","U7 21-24.ay","U8 46-48.ay","U9 60-64.ay"].map((u,i)=>(
                <div key={i} className="bg-white rounded-xl px-2 py-1.5 text-center">
                  <p className="text-[10px] font-bold text-blue-700">{u}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {subTab==="sss" && (
        <div className="space-y-2">
          {KIDS_FAQ.map((f,i)=>(
            <div key={i} className="bg-card border rounded-2xl overflow-hidden shadow-sm">
              <button onClick={()=>setOpenFaq(openFaq===i?null:i)}
                className="w-full flex items-center justify-between p-4 text-left gap-3">
                <p className="text-sm font-bold flex-1">{f.q}</p>
                <div className={`w-6 h-6 rounded-full bg-muted flex items-center justify-center transition-transform shrink-0 ${openFaq===i?"rotate-90":""}`}>
                  <ChevronRight className="w-3.5 h-3.5"/>
                </div>
              </button>
              {openFaq===i && (
                <div className="px-4 pb-4 border-t bg-muted/30 pt-3">
                  <p className="text-sm text-muted-foreground leading-relaxed">{f.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {subTab==="linkler" && (
        <div className="space-y-2.5">
          <p className="text-[11px] text-muted-foreground">Resmi kurumlar ve faydalı kaynaklar</p>
          {USEFUL_LINKS.map((l,i)=>(
            <a key={i} href={l.url} target="_blank" rel="noopener noreferrer"
              className="bg-card border rounded-2xl p-4 flex items-center gap-3 shadow-sm hover:shadow-md transition-all group">
              <span className="text-2xl shrink-0">{l.emoji}</span>
              <p className="flex-1 font-bold text-sm group-hover:text-primary transition-colors">{l.title}</p>
              <ExternalLink className="w-4 h-4 text-muted-foreground shrink-0"/>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function KidsPage() {
  const [activeTab, setActiveTab] = useState<TabId>("etkinlik");

  return (
    <div className="flex flex-col w-full min-h-screen bg-background">
      {/* Header */}
      <div className="relative overflow-hidden" style={{background:"linear-gradient(135deg,#BE185D 0%,#EC4899 60%,#F9A8D4 100%)"}}>
        <div className="absolute inset-0 opacity-10" style={{backgroundImage:"radial-gradient(circle at 1px 1px, white 1px, transparent 0)",backgroundSize:"24px 24px"}}/>
        <div className="relative px-4 pt-4 pb-5">
          <div className="flex items-center gap-3 mb-4">
            <Link href="/" className="p-2 -ml-1 bg-white/20 rounded-full hover:bg-white/30 transition-colors">
              <ChevronLeft className="w-5 h-5 text-white"/>
            </Link>
            <div>
              <p className="text-white/70 text-[11px] font-extrabold tracking-widest uppercase">GurbetKids</p>
              <h1 className="text-xl font-extrabold text-white">Çocuklar & Aile</h1>
            </div>
            <div className="ml-auto text-2xl">👨‍👩‍👧</div>
          </div>
          {/* Quick stats */}
          <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-hide">
            {[
              {v:"€255",  l:"Kindergeld"},
              {v:"€1.800",l:"Max Elterngeld"},
              {v:"10",    l:"Etkinlik"},
              {v:"7",     l:"TR Doktor"},
            ].map(s=>(
              <div key={s.l} className="shrink-0 bg-white/15 backdrop-blur-sm rounded-xl px-3.5 py-2">
                <p className="text-white font-extrabold text-base leading-none">{s.v}</p>
                <p className="text-white/70 text-[10px] mt-0.5">{s.l}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tab nav */}
      <div className="bg-background border-b sticky top-0 z-10">
        <div className="flex overflow-x-auto scrollbar-hide">
          {TABS.map(t=>(
            <button key={t.id} onClick={()=>setActiveTab(t.id)}
              className={`flex-1 min-w-[72px] flex flex-col items-center gap-0.5 py-3 text-[11px] font-bold transition-all border-b-2 ${activeTab===t.id?"border-pink-500 text-pink-600":"border-transparent text-muted-foreground hover:text-foreground"}`}>
              <span className="text-base">{t.icon}</span>{t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-4 py-4 pb-28">
        {activeTab==="etkinlik" && <ActivitiesTab/>}
        {activeTab==="doktor"   && <DoctorsTab/>}
        {activeTab==="egitim"   && <EducationTab/>}
        {activeTab==="destek"   && <SupportTab/>}
        {activeTab==="bilgi"    && <KnowledgeTab/>}
      </div>
    </div>
  );
}
