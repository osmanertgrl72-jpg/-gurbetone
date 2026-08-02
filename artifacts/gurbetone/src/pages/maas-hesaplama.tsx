import React, { useState, useMemo, useCallback } from "react";
import { Link } from "wouter";
import {
  ChevronLeft, Euro, TrendingUp, BarChart2, Clock, Calendar,
  FileText, Upload, Sparkles, Download, Info, AlertCircle,
  CheckCircle, PiggyBank, Home, Users, Calculator, RefreshCw,
  ArrowUpRight, ArrowDownRight, ChevronRight, Star
} from "lucide-react";
import {
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
  AreaChart, Area,
} from "recharts";
import {
  calcNetSalary, calcOvertime, calcMonthlyFromHourly, calcHourlyFromMonthly,
  TAX_CLASSES, GERMAN_STATES, PUBLIC_HOLIDAYS_2025, FAMILY_BENEFITS,
  PAYROLL_TERMS, MOCK_PAYROLL_HISTORY, COST_OF_LIVING,
  MINDESTLOHN_2024, MINDESTLOHN_2025, MOCK_NEWS, GUIDES, FAQ_ITEMS,
} from "@/data/maas-hesaplama";

// ── Brand palette ──────────────────────────────────────────────────────────────
const C = { net:"#1B3A7A", gold:"#F0B429", kv:"#3B82F6", pv:"#8B5CF6",
             av:"#10B981", lohnsteuer:"#EF4444", soli:"#F97316", rente:"#F59E0B" };
const fmt = (n: number) => new Intl.NumberFormat("de-DE",{style:"currency",currency:"EUR",maximumFractionDigits:0}).format(n);
const fmtDec = (n: number) => new Intl.NumberFormat("de-DE",{style:"currency",currency:"EUR",maximumFractionDigits:2}).format(n);
const pct = (n: number) => `${n.toFixed(1)} %`;

type TabId = "dashboard"|"calculator"|"overtime"|"vacation"|"taxes"|"simulation"|"bilgi";
const TABS: { id: TabId; icon: string; label: string }[] = [
  { id:"dashboard",   icon:"📊", label:"Dashboard"   },
  { id:"calculator",  icon:"💶", label:"Hesaplama"    },
  { id:"overtime",    icon:"⏰", label:"Mesai"        },
  { id:"vacation",    icon:"🏖️", label:"İzin"         },
  { id:"taxes",       icon:"📋", label:"Vergi"        },
  { id:"simulation",  icon:"📈", label:"Simülasyon"   },
  { id:"bilgi",       icon:"📚", label:"Bilgi Merkezi"},
];

// ── Micro components ───────────────────────────────────────────────────────────
function StatCard({ label, value, sub, icon, accent = false }: {
  label: string; value: string; sub?: string; icon: React.ReactNode; accent?: boolean;
}) {
  return (
    <div className={`rounded-2xl p-4 flex flex-col gap-1 shadow-sm border ${accent ? "bg-primary text-primary-foreground border-primary" : "bg-card"}`}>
      <div className="flex items-center justify-between mb-1">
        <span className={`text-[10px] font-bold tracking-wider uppercase ${accent ? "text-primary-foreground/70" : "text-muted-foreground"}`}>{label}</span>
        <div className={`${accent ? "text-primary-foreground/80" : "text-muted-foreground"}`}>{icon}</div>
      </div>
      <span className={`text-xl font-extrabold leading-none ${accent ? "text-primary-foreground" : "text-foreground"}`}>{value}</span>
      {sub && <span className={`text-[11px] mt-0.5 ${accent ? "text-primary-foreground/70" : "text-muted-foreground"}`}>{sub}</span>}
    </div>
  );
}

function DeductRow({ label, amount, color, pctVal }: { label: string; amount: number; color: string; pctVal: number }) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: color }} />
      <span className="text-xs flex-1 text-foreground/80">{label}</span>
      <div className="h-1 flex-1 rounded-full bg-muted overflow-hidden max-w-[80px]">
        <div className="h-full rounded-full" style={{ width:`${Math.min(pctVal*2.5,100)}%`, background: color }} />
      </div>
      <span className="text-xs font-bold tabular-nums w-16 text-right">{fmtDec(amount)}</span>
    </div>
  );
}

function SectionTitle({ icon, title, sub }: { icon: string; title: string; sub?: string }) {
  return (
    <div className="mb-4">
      <div className="flex items-center gap-2">
        <span className="text-lg">{icon}</span>
        <h2 className="font-extrabold text-base">{title}</h2>
      </div>
      {sub && <p className="text-xs text-muted-foreground mt-0.5 ml-7">{sub}</p>}
    </div>
  );
}

function GlassCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-card/80 backdrop-blur-sm border rounded-2xl shadow-sm ${className}`}>
      {children}
    </div>
  );
}

// ── Shared calculator state (lifted up) ───────────────────────────────────────
interface CalcState {
  gross: number; taxClass: number; state: string;
  kirchensteuer: boolean; hasChildren: boolean;
}

// ══════════════════════════════════════════════════════════════════════════════
// TAB 1 — Dashboard (Full Financial Center)
// ══════════════════════════════════════════════════════════════════════════════
function DashboardTab({ calc, setActiveTab }: { calc: CalcState; setActiveTab: (t: TabId) => void }) {
  const r = useMemo(() => calcNetSalary(calc.gross, calc.taxClass, calc.kirchensteuer, calc.hasChildren, calc.state), [calc]);

  const now = new Date();
  const dayOfYear = Math.floor((now.getTime() - new Date(now.getFullYear(), 0, 1).getTime()) / 86_400_000) + 1;
  const vacRemaining = Math.max(0, Math.floor((24 / 365) * dayOfYear) - 10);
  const refundEst    = Math.max(0, (3500 - 1230) * (r.taxRate / 100));
  const chartData    = [...MOCK_PAYROLL_HISTORY].reverse();
  const current      = MOCK_PAYROLL_HISTORY[0];
  const prev         = MOCK_PAYROLL_HISTORY[1];
  const momChange    = ((current.net - prev.net) / prev.net) * 100;
  const yearGrowth   = ((MOCK_PAYROLL_HISTORY[0].net - MOCK_PAYROLL_HISTORY[11].net) / MOCK_PAYROLL_HISTORY[11].net) * 100;

  const pieData = [
    { name:"Net Maaş",       value:+r.net.toFixed(2),        color:C.net        },
    { name:"Emeklilik (RV)", value:+r.rente.toFixed(2),      color:C.rente      },
    { name:"Sağlık (KV)",    value:+r.kv.toFixed(2),         color:C.kv         },
    { name:"Bakım (PV)",     value:+r.pv.toFixed(2),         color:C.pv         },
    { name:"İşsizlik (AV)", value:+r.av.toFixed(2),          color:C.av         },
    { name:"Lohnsteuer",     value:+r.lohnsteuer.toFixed(2), color:C.lohnsteuer },
    ...(r.soli>0.5 ? [{name:"Soli",value:+r.soli.toFixed(2),color:C.soli}] : []),
  ];

  return (
    <div className="space-y-5">

      {/* ── Hero Card ──────────────────────────────────── */}
      <div className="rounded-3xl overflow-hidden shadow-xl" style={{background:"linear-gradient(135deg,#0A1628 0%,#1B3A7A 60%,#243D73 100%)"}}>
        <div className="p-5">
          <p className="text-white/60 text-[10px] font-extrabold tracking-widest uppercase mb-1">Aylık Net Maaş</p>
          <p className="text-4xl font-extrabold text-white mb-0.5">{fmt(r.net)}</p>
          <p className="text-white/50 text-xs">Brüt {fmt(r.gross)} · SK{calc.taxClass} · {GERMAN_STATES.find(s=>s.code===calc.state)?.name}</p>
          <div className="flex gap-3 mt-4 overflow-x-auto pb-1">
            {[
              {label:"NET YIL",    val:fmt(r.netAnnual)},
              {label:"ETKİLİ VERGİ", val:pct(r.effectiveRate)},
              {label:"SV TOPLAM", val:fmtDec(r.svTotal)},
              {label:"YIL BÜYÜME",val:`+${yearGrowth.toFixed(1)}%`},
            ].map((s,i)=>(
              <React.Fragment key={s.label}>
                {i>0 && <div className="w-px bg-white/10 shrink-0"/>}
                <div className="shrink-0">
                  <p className="text-white/50 text-[9px]">{s.label}</p>
                  <p className="text-white font-bold text-xs whitespace-nowrap">{s.val}</p>
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>
        <div className="h-1" style={{background:"linear-gradient(90deg,#F0B429,#FBBF24,#F0B429)"}}/>
      </div>

      {/* ── 5 Mini Stats (horizontal scroll) ──────────── */}
      <div className="flex gap-2.5 overflow-x-auto pb-1 -mx-4 px-4 scrollbar-hide">
        {[
          {label:"Net Maaş",    value:fmt(r.net),                icon:"💶", sub:"Aylık",   color:"text-primary"},
          {label:"Kesilen Vergi",value:fmtDec(r.taxTotal),       icon:"📋", sub:"Bu ay",   color:"text-red-500"},
          {label:"Kalan İzin",  value:`${vacRemaining} gün`,     icon:"🏖️", sub:"2025",    color:"text-emerald-600"},
          {label:"Fazla Mesai", value:`${current.ot} saat`,      icon:"⏰", sub:"Bu ay",   color:"text-amber-600"},
          {label:"Aylık Değişim",value:`${momChange>=0?"+":""}${momChange.toFixed(1)}%`,icon:momChange>=0?"📈":"📉",sub:"Geçen aya göre",color:momChange>=0?"text-emerald-600":"text-red-500"},
        ].map(s=>(
          <div key={s.label} className="shrink-0 w-[120px] bg-card border rounded-2xl p-3 shadow-sm">
            <span className="text-lg">{s.icon}</span>
            <p className={`text-base font-extrabold mt-1 leading-none ${s.color}`}>{s.value}</p>
            <p className="text-[10px] font-bold text-foreground/70 mt-0.5">{s.label}</p>
            <p className="text-[9px] text-muted-foreground">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* ── 4 Quick-Access Cards ───────────────────────── */}
      <div className="grid grid-cols-2 gap-3">
        {[
          {icon:"💶",label:"Net Maaş",  value:fmt(r.net),        sub:`SK${calc.taxClass} · aylık`,  tab:"calculator" as TabId, bg:"bg-card",         tv:"text-primary"},
          {icon:"💰",label:"Brüt Maaş", value:fmt(r.gross),      sub:fmt(r.grossAnnual)+" yıllık",  tab:"calculator" as TabId, bg:"bg-card",         tv:"text-foreground"},
          {icon:"💸",label:"Vergi İadesi",value:fmtDec(refundEst),sub:"Tahmini · Detay →",          tab:"taxes"      as TabId, bg:"bg-amber-50 dark:bg-amber-900/10", tv:"text-amber-600"},
          {icon:"🏖️",label:"İzin Bakiye",value:`${vacRemaining} gün`,sub:`Kalan · ${now.getFullYear()}`,tab:"vacation" as TabId, bg:"bg-emerald-50 dark:bg-emerald-900/10",tv:"text-emerald-600"},
        ].map(c=>(
          <button key={c.label} onClick={()=>setActiveTab(c.tab)}
            className={`rounded-2xl p-4 text-left shadow-sm border ${c.bg} hover:shadow-md transition-shadow group`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xl">{c.icon}</span>
              <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors"/>
            </div>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">{c.label}</p>
            <p className={`text-2xl font-extrabold leading-none ${c.tv}`}>{c.value}</p>
            <p className="text-[11px] text-muted-foreground mt-1">{c.sub}</p>
          </button>
        ))}
      </div>

      {/* ── 12-Month Area Chart ────────────────────────── */}
      <GlassCard className="p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Son 12 Ay Net Maaş</p>
          <span className="text-xs font-extrabold text-emerald-600">+{yearGrowth.toFixed(1)}% yıllık</span>
        </div>
        <ResponsiveContainer width="100%" height={150}>
          <AreaChart data={chartData} margin={{top:4,right:0,left:0,bottom:0}}>
            <defs>
              <linearGradient id="dashGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor={C.gold} stopOpacity={0.35}/>
                <stop offset="95%" stopColor={C.gold} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0"/>
            <XAxis dataKey="short" tick={{fontSize:9}} axisLine={false} tickLine={false}/>
            <YAxis tick={{fontSize:9}} tickFormatter={v=>`€${(v/1000).toFixed(1)}k`} axisLine={false} tickLine={false} width={38}/>
            <Tooltip formatter={(v:number)=>fmt(v)} labelStyle={{fontSize:10}} contentStyle={{borderRadius:12,border:"none",boxShadow:"0 4px 20px rgba(0,0,0,0.1)"}}/>
            <Area type="monotone" dataKey="net" name="Net Maaş" stroke={C.gold} fill="url(#dashGrad)" strokeWidth={2.5} dot={false} activeDot={{r:5,fill:C.gold}}/>
          </AreaChart>
        </ResponsiveContainer>
      </GlassCard>

      {/* ── Tax Deductions Bar Chart ───────────────────── */}
      <GlassCard className="p-4">
        <p className="text-xs font-bold text-muted-foreground mb-3 uppercase tracking-wider">Vergi & SV Kesintileri — Son 6 Ay</p>
        <ResponsiveContainer width="100%" height={140}>
          <BarChart data={chartData.slice(-6)} margin={{top:0,right:0,left:0,bottom:0}} barSize={18}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0"/>
            <XAxis dataKey="short" tick={{fontSize:9}} axisLine={false} tickLine={false}/>
            <YAxis tick={{fontSize:9}} tickFormatter={v=>`€${v}`} axisLine={false} tickLine={false} width={36}/>
            <Tooltip formatter={(v:number)=>fmtDec(v)} contentStyle={{borderRadius:12,border:"none",boxShadow:"0 4px 20px rgba(0,0,0,0.1)"}}/>
            <Bar dataKey="tax" name="Vergi" fill={C.lohnsteuer} radius={[3,3,0,0]} stackId="a"/>
            <Bar dataKey="sv"  name="SV"    fill={C.kv}          radius={[3,3,0,0]} stackId="a"/>
          </BarChart>
        </ResponsiveContainer>
      </GlassCard>

      {/* ── Overtime & Vacation Stats ──────────────────── */}
      <GlassCard className="p-4">
        <p className="text-xs font-bold text-muted-foreground mb-3 uppercase tracking-wider">Fazla Mesai & İzin İstatistikleri</p>
        <ResponsiveContainer width="100%" height={120}>
          <BarChart data={chartData.slice(-6)} margin={{top:0,right:0,left:0,bottom:0}} barSize={14}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0"/>
            <XAxis dataKey="short" tick={{fontSize:9}} axisLine={false} tickLine={false}/>
            <YAxis tick={{fontSize:9}} axisLine={false} tickLine={false} width={20}/>
            <Tooltip contentStyle={{borderRadius:12,border:"none",boxShadow:"0 4px 20px rgba(0,0,0,0.1)"}}/>
            <Bar dataKey="ot" name="Fazla Mesai (sa)" fill={C.rente} radius={[3,3,0,0]}/>
          </BarChart>
        </ResponsiveContainer>
      </GlassCard>

      {/* ── Quick Actions ──────────────────────────────── */}
      <div>
        <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">Hızlı İşlemler</p>
        <div className="grid grid-cols-2 gap-2">
          {([
            {label:"Maaş Hesapla",    icon:"💶", tab:"calculator"},
            {label:"Vergi İadesi",    icon:"💸", tab:"taxes"},
            {label:"İzin Hesapla",    icon:"🏖️", tab:"vacation"},
            {label:"Mesai Hesapla",   icon:"⏰", tab:"overtime"},
          ] as {label:string;icon:string;tab:TabId}[]).map(a=>(
            <button key={a.label} onClick={()=>setActiveTab(a.tab)}
              className="flex items-center gap-2.5 p-3.5 bg-card border rounded-2xl shadow-sm hover:shadow-md hover:border-primary/30 transition-all text-left group">
              <span className="text-xl">{a.icon}</span>
              <span className="text-sm font-bold group-hover:text-primary transition-colors flex-1">{a.label}</span>
              <ChevronRight className="w-3.5 h-3.5 text-muted-foreground"/>
            </button>
          ))}
        </div>
        <button className="w-full mt-2 flex items-center gap-2.5 p-3.5 rounded-2xl text-left group transition-colors"
          style={{background:"linear-gradient(135deg,#F0B429,#FBBF24)"}}>
          <span className="text-xl">📄</span>
          <span className="text-sm font-extrabold text-amber-900 flex-1">PDF Maaş Raporu Oluştur</span>
          <Download className="w-4 h-4 text-amber-800"/>
        </button>
      </div>

      {/* ── Salary History ─────────────────────────────── */}
      <GlassCard className="p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Maaş Geçmişi</p>
          <button onClick={()=>setActiveTab("bilgi")} className="text-[11px] font-bold text-primary">Tümü →</button>
        </div>
        <div className="space-y-2">
          {MOCK_PAYROLL_HISTORY.slice(0,5).map((h,i)=>{
            const change = i < MOCK_PAYROLL_HISTORY.length-1 ? ((h.net - MOCK_PAYROLL_HISTORY[i+1].net) / MOCK_PAYROLL_HISTORY[i+1].net)*100 : 0;
            return (
              <div key={i} className="flex items-center justify-between py-2.5 border-b last:border-0">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-primary/8 flex items-center justify-center">
                    <span className="text-[10px] font-extrabold text-primary">{h.short}</span>
                  </div>
                  <div>
                    <p className="text-sm font-bold">{h.month}</p>
                    <p className="text-[10px] text-muted-foreground">Brüt {fmt(h.gross)} · {h.ot}sa OT</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-extrabold text-primary text-sm">{fmt(h.net)}</p>
                  {change !== 0 && (
                    <p className={`text-[10px] font-bold ${change>0?"text-emerald-500":"text-red-500"}`}>
                      {change>0?"+":""}{change.toFixed(1)}%
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </GlassCard>

      {/* ── News Preview ───────────────────────────────── */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-extrabold">📰 Son Haberler</p>
          <button onClick={()=>setActiveTab("bilgi")} className="text-[11px] font-bold text-primary">Tümü →</button>
        </div>
        <div className="space-y-2.5">
          {MOCK_NEWS.slice(0,3).map(n=>(
            <div key={n.id} className="bg-card border rounded-2xl p-3.5 shadow-sm">
              <div className="flex items-start gap-2.5">
                <div className="flex-1">
                  <p className="text-sm font-bold leading-snug mb-1.5">{n.title}</p>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${n.tagColor}`}>{n.tag}</span>
                    <span className="text-[10px] text-muted-foreground">{n.source} · {n.date}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Donut breakdown ────────────────────────────── */}
      <GlassCard className="p-4">
        <p className="text-xs font-bold text-muted-foreground mb-3 uppercase tracking-wider">Aylık Brüt Dağılımı</p>
        <div className="flex items-center gap-2">
          <div className="w-[160px] shrink-0">
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={46} outerRadius={72} paddingAngle={2} dataKey="value">
                  {pieData.map((e,i)=><Cell key={i} fill={e.color} stroke="none"/>)}
                </Pie>
                <Tooltip formatter={(v:number)=>fmtDec(v)}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex-1 space-y-1.5">
            {pieData.map(d=>(
              <div key={d.name} className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full shrink-0" style={{background:d.color}}/>
                <span className="text-[10px] flex-1 leading-tight">{d.name}</span>
                <span className="text-[10px] font-bold tabular-nums">{fmtDec(d.value)}</span>
              </div>
            ))}
          </div>
        </div>
      </GlassCard>

      {/* ── Premium Upsell ─────────────────────────────── */}
      <div className="rounded-3xl overflow-hidden shadow-lg" style={{background:"linear-gradient(135deg,#0A1628,#1B3A7A)"}}>
        <div className="p-5">
          <div className="flex items-center gap-2 mb-1">
            <Star className="w-5 h-5 text-secondary fill-secondary"/>
            <p className="font-extrabold text-white text-base">Premium Özellikler</p>
          </div>
          <p className="text-white/60 text-xs mb-4">Almanya'nın en kapsamlı maaş aracı</p>
          <div className="space-y-2 mb-5">
            {["🤖 AI ile bordro analizi","💡 Kişisel vergi tasarrufu önerileri","📊 PDF & Excel dışa aktarma","♾️ Sınırsız hesaplama","🚫 Reklamsız deneyim"].map(f=>(
              <div key={f} className="flex items-center gap-2 text-white/80 text-sm">
                <CheckCircle className="w-3.5 h-3.5 text-secondary shrink-0"/>
                <span>{f}</span>
              </div>
            ))}
          </div>
          <button className="w-full py-3.5 rounded-2xl font-extrabold text-amber-900 shadow-lg"
            style={{background:"linear-gradient(135deg,#F0B429,#FBBF24)"}}>
            Premium'a Geç — €4,99/ay
          </button>
        </div>
        <div className="h-1" style={{background:"linear-gradient(90deg,#F0B429,#FBBF24,#F0B429)"}}/>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// TAB 2 — Hesaplama (Gross → Net, Hourly, Monthly, Yearly)
// ══════════════════════════════════════════════════════════════════════════════
function CalculatorTab({ calc, setCalc }: { calc: CalcState; setCalc: (c: CalcState) => void }) {
  const r = useMemo(() => calcNetSalary(calc.gross, calc.taxClass, calc.kirchensteuer, calc.hasChildren, calc.state), [calc]);
  const [mode, setMode] = useState<"monthly"|"hourly"|"yearly">("monthly");
  const [hourlyInput, setHourlyInput] = useState(25);
  const [hoursPerWeek, setHoursPerWeek] = useState(40);

  const monthlyFromHourly = calcMonthlyFromHourly(hourlyInput, hoursPerWeek);
  const hourlyFromMonthly = calcHourlyFromMonthly(calc.gross, hoursPerWeek);

  return (
    <div className="space-y-4">
      {/* Mode picker */}
      <div className="grid grid-cols-3 gap-2">
        {(["monthly","hourly","yearly"] as const).map(m => (
          <button key={m} onClick={() => setMode(m)}
            className={`py-2.5 rounded-xl text-xs font-bold transition-all ${mode===m ? "bg-primary text-primary-foreground shadow" : "bg-muted text-muted-foreground hover:text-foreground"}`}>
            {m==="monthly" ? "📅 Aylık" : m==="hourly" ? "⏱️ Saatlik" : "📆 Yıllık"}
          </button>
        ))}
      </div>

      {mode === "monthly" && (
        <>
          {/* Gross slider */}
          <GlassCard className="p-5">
            <div className="flex items-end justify-between mb-4">
              <div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-0.5">Brüt Aylık Maaş</p>
                <p className="text-3xl font-extrabold text-foreground">{fmt(calc.gross)}</p>
              </div>
              <p className="text-xs text-muted-foreground">{fmt(calc.gross*12)}/yıl</p>
            </div>
            <input type="range" min={500} max={15000} step={50} value={calc.gross}
              onChange={e => setCalc({...calc, gross: +e.target.value})}
              className="w-full accent-primary h-2 rounded-full cursor-pointer" />
            <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
              <span>€500</span><span>€15.000</span>
            </div>
          </GlassCard>

          {/* Tax class */}
          <GlassCard className="p-4">
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-3">Steuerklasse</p>
            <div className="grid grid-cols-6 gap-1.5">
              {[1,2,3,4,5,6].map(c => (
                <button key={c} onClick={() => setCalc({...calc, taxClass: c})}
                  className={`py-2.5 rounded-xl text-sm font-extrabold transition-all ${calc.taxClass===c ? "bg-primary text-primary-foreground shadow-md scale-105" : "bg-muted text-foreground hover:bg-muted/80"}`}>
                  {c}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-muted-foreground mt-2.5">
              {TAX_CLASSES[calc.taxClass-1].suitable}
            </p>
          </GlassCard>

          {/* Toggles row */}
          <div className="grid grid-cols-2 gap-3">
            <button onClick={() => setCalc({...calc, kirchensteuer: !calc.kirchensteuer})}
              className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all ${calc.kirchensteuer ? "border-primary bg-primary/5" : "border-border bg-card"}`}>
              <div className="text-left">
                <p className="text-xs font-bold">Kirchensteuer</p>
                <p className="text-[10px] text-muted-foreground">%{GERMAN_STATES.find(s=>s.code===calc.state)?.kirchenRate} ({calc.state})</p>
              </div>
              <div className={`w-9 h-5 rounded-full transition-colors relative ${calc.kirchensteuer ? "bg-primary" : "bg-muted"}`}>
                <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${calc.kirchensteuer ? "left-[18px]" : "left-0.5"}`} />
              </div>
            </button>
            <button onClick={() => setCalc({...calc, hasChildren: !calc.hasChildren})}
              className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all ${calc.hasChildren ? "border-primary bg-primary/5" : "border-border bg-card"}`}>
              <div className="text-left">
                <p className="text-xs font-bold">Çocuk Var</p>
                <p className="text-[10px] text-muted-foreground">PV: {calc.hasChildren?"1.7":"2.05"}%</p>
              </div>
              <div className={`w-9 h-5 rounded-full transition-colors relative ${calc.hasChildren ? "bg-primary" : "bg-muted"}`}>
                <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${calc.hasChildren ? "left-[18px]" : "left-0.5"}`} />
              </div>
            </button>
          </div>

          {/* State selector */}
          <GlassCard className="p-4">
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2">Eyalet</p>
            <select value={calc.state} onChange={e => setCalc({...calc, state: e.target.value})}
              className="w-full bg-muted border-0 rounded-xl px-3 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary">
              {GERMAN_STATES.map(s => <option key={s.code} value={s.code}>{s.name}</option>)}
            </select>
          </GlassCard>

          {/* Net result */}
          <div className="rounded-3xl overflow-hidden" style={{ background:"linear-gradient(135deg,#0A1628,#1B3A7A)" }}>
            <div className="p-5">
              <p className="text-white/60 text-[10px] uppercase tracking-widest mb-1">Aylık NET Maaşınız</p>
              <p className="text-4xl font-extrabold text-white mb-3">{fmt(r.net)}</p>
              <div className="space-y-2">
                <DeductRow label="Emeklilik (RV)" amount={r.rente} color={C.rente} pctVal={r.rente/r.gross*100} />
                <DeductRow label="Sağlık (KV)"    amount={r.kv}    color={C.kv}    pctVal={r.kv/r.gross*100} />
                <DeductRow label="Bakım (PV)"     amount={r.pv}    color={C.pv}    pctVal={r.pv/r.gross*100} />
                <DeductRow label="İşsizlik (AV)"  amount={r.av}    color={C.av}    pctVal={r.av/r.gross*100} />
                <DeductRow label="Lohnsteuer"     amount={r.lohnsteuer} color={C.lohnsteuer} pctVal={r.lohnsteuer/r.gross*100} />
                {r.soli > 0.5 && <DeductRow label="Solidaritätszuschlag" amount={r.soli} color={C.soli} pctVal={r.soli/r.gross*100} />}
                {r.kirchen > 0.5 && <DeductRow label="Kirchensteuer" amount={r.kirchen} color="#EC4899" pctVal={r.kirchen/r.gross*100} />}
              </div>
              <div className="border-t border-white/20 mt-3 pt-3 flex justify-between">
                <span className="text-white/70 text-xs">Toplam kesinti</span>
                <span className="text-white font-bold text-sm">{fmtDec(r.totalDeductions)} ({pct(r.effectiveRate)})</span>
              </div>
            </div>
            <div className="h-1" style={{ background:"linear-gradient(90deg,#F0B429,#FBBF24,#F0B429)" }} />
          </div>
        </>
      )}

      {mode === "hourly" && (
        <div className="space-y-4">
          {/* Min wage info */}
          <div className="rounded-2xl p-4 border" style={{ background:"linear-gradient(135deg,#F0B429,#FBBF24)" }}>
            <p className="text-[10px] font-extrabold text-amber-900 uppercase tracking-wider mb-1">🇩🇪 Asgari Ücret (Mindestlohn)</p>
            <div className="flex gap-6">
              <div><p className="text-2xl font-extrabold text-amber-900">€{MINDESTLOHN_2024}</p><p className="text-amber-800 text-[10px]">2024 (saat)</p></div>
              <div><p className="text-2xl font-extrabold text-amber-900">€{MINDESTLOHN_2025}</p><p className="text-amber-800 text-[10px]">2025 (saat)</p></div>
            </div>
          </div>
          <GlassCard className="p-4 space-y-4">
            <div>
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Saatlik Ücret (€)</label>
              <input type="number" min={12} max={200} value={hourlyInput} onChange={e => setHourlyInput(+e.target.value)}
                className="w-full mt-2 bg-muted rounded-xl px-4 py-3 text-xl font-extrabold focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div>
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Haftalık Çalışma Saati</label>
              <div className="flex gap-2 mt-2">
                {[20,25,30,35,40].map(h => (
                  <button key={h} onClick={() => setHoursPerWeek(h)}
                    className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${hoursPerWeek===h ? "bg-primary text-primary-foreground" : "bg-muted"}`}>{h}</button>
                ))}
              </div>
            </div>
          </GlassCard>
          <div className="grid grid-cols-2 gap-3">
            <StatCard label="Aylık Brüt"   value={fmt(monthlyFromHourly)}  sub={`${hoursPerWeek*4.33} sa/ay`} icon={<Calendar className="w-4 h-4"/>} accent />
            <StatCard label="Yıllık Brüt"  value={fmt(monthlyFromHourly*12)} sub="12 ay"                        icon={<TrendingUp className="w-4 h-4"/>} />
            <StatCard label="Mevcut → Saatlik" value={`€${calcHourlyFromMonthly(calc.gross, hoursPerWeek).toFixed(2)}`} sub={`Brüt ${fmt(calc.gross)}'den`} icon={<Clock className="w-4 h-4"/>} />
            <StatCard label="Net Saatlik"  value={`€${(calcNetSalary(monthlyFromHourly,calc.taxClass,calc.kirchensteuer,calc.hasChildren,calc.state).net/((hoursPerWeek*52)/12)).toFixed(2)}`} sub="Yaklaşık" icon={<Euro className="w-4 h-4"/>} />
          </div>
        </div>
      )}

      {mode === "yearly" && (
        <div className="space-y-4">
          <GlassCard className="p-5">
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-4">Yıllık Özet</p>
            <div className="space-y-3">
              {[
                { label: "Brüt Yıllık",       value: fmt(r.grossAnnual),              color: "bg-primary" },
                { label: "Sosyal Sigorta (yıl)", value: fmt(r.svTotal*12),              color: "bg-amber-400" },
                { label: "Vergi Toplamı (yıl)", value: fmt(r.taxTotal*12),             color: "bg-red-400" },
                { label: "Net Yıllık",          value: fmt(r.netAnnual),               color: "bg-emerald-500" },
              ].map(row => (
                <div key={row.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${row.color}`} />
                    <span className="text-sm">{row.label}</span>
                  </div>
                  <span className="font-extrabold text-sm">{row.value}</span>
                </div>
              ))}
            </div>
          </GlassCard>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={[{ name:"Brüt", val:r.grossAnnual },{ name:"Sosyal Sig.", val:r.svTotal*12 },{ name:"Vergi", val:r.taxTotal*12 },{ name:"Net", val:r.netAnnual }]} barSize={40}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize:10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize:10 }} tickFormatter={v=>`€${(v/1000).toFixed(0)}k`} axisLine={false} tickLine={false} />
              <Tooltip formatter={(v: number) => fmt(v)} />
              <Bar dataKey="val" radius={[6,6,0,0]}>
                {[C.net,"#F59E0B","#EF4444","#10B981"].map((c,i) => <Cell key={i} fill={c} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// TAB 3 — Mesai (Overtime, Night Shift, Holiday Pay)
// ══════════════════════════════════════════════════════════════════════════════
function OvertimeTab({ calc }: { calc: CalcState }) {
  const baseHourly = calcHourlyFromMonthly(calc.gross);
  const [otHours, setOtHours] = useState(10);
  const [otPremium, setOtPremium] = useState(25);
  const [nightHours, setNightHours] = useState(8);
  const [holidayDays, setHolidayDays] = useState(3);

  const ot = calcOvertime(baseHourly, otHours, otPremium);
  const nightPay = baseHourly * nightHours * 1.25;
  const holidayPay = (calc.gross / 21.75) * holidayDays;

  return (
    <div className="space-y-5">
      <SectionTitle icon="⏰" title="Fazla Mesai Hesabı" sub="Brüt maaşınızdan saatlik ücret otomatik hesaplanır" />

      <GlassCard className="p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Saatlik Baz Ücret</p>
          <p className="font-extrabold text-primary">{fmtDec(baseHourly)}/saat</p>
        </div>
        <div className="space-y-4">
          <div>
            <div className="flex justify-between mb-1">
              <label className="text-xs font-medium">Fazla Mesai Saati</label>
              <span className="text-xs font-bold text-primary">{otHours} saat</span>
            </div>
            <input type="range" min={1} max={80} value={otHours} onChange={e=>setOtHours(+e.target.value)} className="w-full accent-primary" />
          </div>
          <div>
            <p className="text-xs font-medium mb-2">Fazla Mesai Zammı</p>
            <div className="flex gap-2 flex-wrap">
              {[10,25,50,100].map(p => (
                <button key={p} onClick={() => setOtPremium(p)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${otPremium===p ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                  +{p}%
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-4 p-4 rounded-2xl" style={{ background:"linear-gradient(135deg,#0A1628,#1B3A7A)" }}>
          <div className="flex justify-between text-white/70 text-xs mb-1"><span>Baz Ücret</span><span>{fmtDec(ot.base)}</span></div>
          <div className="flex justify-between text-white/70 text-xs mb-2"><span>Zam (+{otPremium}%)</span><span className="text-yellow-300">+{fmtDec(ot.bonus)}</span></div>
          <div className="flex justify-between text-white font-extrabold"><span>Toplam Brüt</span><span className="text-2xl">{fmtDec(ot.total)}</span></div>
        </div>
      </GlassCard>

      <GlassCard className="p-4">
        <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">🌙 Gece Vardiyası (25% Zam)</p>
        <div className="flex items-center gap-3 mb-3">
          <label className="text-xs flex-1">Gece Çalışılan Saat</label>
          <input type="number" min={1} max={40} value={nightHours} onChange={e=>setNightHours(+e.target.value)}
            className="w-20 bg-muted rounded-lg px-3 py-2 text-sm font-bold text-center focus:outline-none focus:ring-1 focus:ring-primary" />
        </div>
        <div className="flex justify-between p-3 bg-muted/50 rounded-xl">
          <span className="text-sm text-muted-foreground">Gece Ücreti</span>
          <span className="font-extrabold text-primary">{fmtDec(nightPay)}</span>
        </div>
      </GlassCard>

      <GlassCard className="p-4">
        <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">🎉 Resmi Tatil Ücreti (Feiertagszuschlag)</p>
        <div className="flex items-center gap-3 mb-3">
          <label className="text-xs flex-1">Tatil Günü Sayısı</label>
          <div className="flex items-center gap-2">
            <button onClick={()=>setHolidayDays(Math.max(1,holidayDays-1))} className="w-8 h-8 rounded-lg bg-muted font-bold">−</button>
            <span className="w-8 text-center font-extrabold">{holidayDays}</span>
            <button onClick={()=>setHolidayDays(Math.min(15,holidayDays+1))} className="w-8 h-8 rounded-lg bg-muted font-bold">+</button>
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between p-3 bg-muted/50 rounded-xl">
            <span className="text-sm text-muted-foreground">Brüt Tatil Ücreti</span>
            <span className="font-extrabold">{fmtDec(holidayPay)}</span>
          </div>
          <div className="flex justify-between p-3 bg-muted/50 rounded-xl">
            <span className="text-sm text-muted-foreground">+100% Tatil Zammı</span>
            <span className="font-extrabold text-amber-500">{fmtDec(holidayPay)}</span>
          </div>
          <div className="flex justify-between p-3 rounded-xl" style={{ background:"linear-gradient(135deg,#F0B429,#FBBF24)" }}>
            <span className="text-sm font-bold text-amber-900">Toplam</span>
            <span className="font-extrabold text-amber-900">{fmtDec(holidayPay*2)}</span>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// TAB 4 — İzin (Vacation Balance + Public Holidays)
// ══════════════════════════════════════════════════════════════════════════════
function VacationTab() {
  const [contractDays, setContractDays] = useState(24);
  const [startYear, setStartYear] = useState(2023);
  const [usedDays, setUsedDays] = useState(10);

  const startDate = new Date(startYear, 0, 1);
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 1);
  const dayOfYear = Math.floor((now.getTime() - startOfYear.getTime()) / 86_400_000) + 1;
  const employed = Math.max(0, Math.min(dayOfYear, (now.getTime() - Math.max(startDate.getTime(), startOfYear.getTime())) / 86_400_000));
  const accrualRate = contractDays / 365;
  const entitled = Math.floor(accrualRate * employed);
  const remaining = Math.max(0, entitled - usedDays);
  const pctUsed = entitled > 0 ? (usedDays / entitled) * 100 : 0;

  return (
    <div className="space-y-5">
      <SectionTitle icon="🏖️" title="İzin Bakiye Hesabı" />
      <GlassCard className="p-4 space-y-4">
        <div>
          <div className="flex justify-between mb-1">
            <label className="text-xs font-medium">Sözleşme İzin Günü/Yıl</label>
            <span className="text-xs font-bold text-primary">{contractDays} gün</span>
          </div>
          <input type="range" min={20} max={35} value={contractDays} onChange={e=>setContractDays(+e.target.value)} className="w-full accent-primary" />
          <div className="flex justify-between text-[10px] text-muted-foreground mt-0.5"><span>20 (yasal min.)</span><span>35</span></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-[10px] font-bold text-muted-foreground">İşe Başlama Yılı</label>
            <select value={startYear} onChange={e=>setStartYear(+e.target.value)}
              className="w-full mt-1 bg-muted border-0 rounded-xl px-3 py-2 text-sm font-medium focus:outline-none focus:ring-1 focus:ring-primary">
              {[2020,2021,2022,2023,2024,2025].map(y=><option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <div>
            <label className="text-[10px] font-bold text-muted-foreground">Kullanılan Gün</label>
            <input type="number" min={0} max={contractDays} value={usedDays} onChange={e=>setUsedDays(+e.target.value)}
              className="w-full mt-1 bg-muted rounded-xl px-3 py-2 text-sm font-bold focus:outline-none focus:ring-1 focus:ring-primary" />
          </div>
        </div>
      </GlassCard>

      {/* Balance display */}
      <div className="rounded-3xl p-5 text-white" style={{ background:"linear-gradient(135deg,#0A1628,#1B3A7A)" }}>
        <p className="text-white/60 text-[10px] uppercase tracking-widest mb-3">{now.getFullYear()} İzin Durumu</p>
        <div className="flex gap-6 mb-4">
          <div><p className="text-3xl font-extrabold">{remaining}</p><p className="text-white/60 text-xs">Kalan Gün</p></div>
          <div className="w-px bg-white/10" />
          <div><p className="text-3xl font-extrabold">{usedDays}</p><p className="text-white/60 text-xs">Kullanılan</p></div>
          <div className="w-px bg-white/10" />
          <div><p className="text-3xl font-extrabold">{entitled}</p><p className="text-white/60 text-xs">Hak Edilmiş</p></div>
        </div>
        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
          <div className="h-full rounded-full" style={{ width:`${pctUsed}%`, background:"linear-gradient(90deg,#F0B429,#FBBF24)" }} />
        </div>
        <p className="text-white/50 text-[11px] mt-1.5">%{pctUsed.toFixed(0)} kullanıldı · {dayOfYear}/365. gün</p>
      </div>

      {/* Public holidays */}
      <SectionTitle icon="📅" title="2025 Resmi Tatiller (Almanya)" />
      <div className="space-y-2">
        {PUBLIC_HOLIDAYS_2025.map(h => (
          <div key={h.date} className="flex items-center gap-3 p-3 bg-card border rounded-2xl shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex flex-col items-center justify-center shrink-0">
              <span className="text-[10px] font-bold text-primary">{new Date(h.date).toLocaleDateString("de-DE",{month:"short"}).toUpperCase()}</span>
              <span className="text-sm font-extrabold text-primary">{new Date(h.date).getDate()}</span>
            </div>
            <div className="flex-1">
              <p className="text-sm font-bold">{h.nameTR}</p>
              <p className="text-[11px] text-muted-foreground">{h.name}</p>
            </div>
            {h.national
              ? <span className="text-[10px] font-bold bg-primary/10 text-primary px-2 py-0.5 rounded-full">Ulusal</span>
              : <span className="text-[10px] font-bold bg-muted text-muted-foreground px-2 py-0.5 rounded-full">Bölgesel</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// TAB 5 — Vergi (Tax Class Comparison + Refund Estimator)
// ══════════════════════════════════════════════════════════════════════════════
function TaxTab({ calc }: { calc: CalcState }) {
  const [refundGross, setRefundGross] = useState(calc.gross);
  const [actualExpenses, setActualExpenses] = useState(3500);

  const compData = [1,2,3,4,5,6].map(tc => {
    const r = calcNetSalary(calc.gross, tc, false, calc.hasChildren, calc.state);
    return { class:`KL ${tc}`, net: +r.net.toFixed(0), tax: +r.taxTotal.toFixed(0), label: `KL${tc}` };
  });

  const standardR = calcNetSalary(refundGross, calc.taxClass, calc.kirchensteuer, calc.hasChildren, calc.state);
  const werbungsActual = Math.max(1230, actualExpenses);
  const savedTax = Math.max(0, (werbungsActual - 1230) * (standardR.taxRate / 100));

  return (
    <div className="space-y-5">
      <SectionTitle icon="📊" title="Steuerklasse Karşılaştırması" sub={`Maaş: ${fmt(calc.gross)}`} />
      <GlassCard className="p-4">
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={compData} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
            <XAxis dataKey="class" tick={{ fontSize:10 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize:10 }} tickFormatter={v=>`€${(v/1000).toFixed(1)}k`} axisLine={false} tickLine={false} />
            <Tooltip formatter={(v: number) => fmtDec(v)} />
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize:10 }} />
            <Bar dataKey="net" name="Net" fill={C.net} radius={[4,4,0,0]} />
            <Bar dataKey="tax" name="Vergi" fill={C.lohnsteuer} radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </GlassCard>

      <div className="space-y-2">
        {TAX_CLASSES.map(tc => {
          const r = calcNetSalary(calc.gross, tc.id, false, calc.hasChildren, calc.state);
          const isActive = tc.id === calc.taxClass;
          return (
            <div key={tc.id} className={`p-4 rounded-2xl border transition-all ${isActive ? "border-primary bg-primary/5 shadow-md" : "bg-card border-border"}`}>
              <div className="flex items-start justify-between mb-1">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{tc.icon}</span>
                  <div>
                    <p className={`text-sm font-extrabold ${isActive ? "text-primary" : ""}`}>{tc.label}</p>
                    <p className="text-[10px] text-muted-foreground">{tc.suitable}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-extrabold text-base">{fmt(r.net)}</p>
                  <p className="text-[11px] text-muted-foreground">net/ay</p>
                </div>
              </div>
              {isActive && <div className="mt-1.5 text-[10px] font-bold text-primary bg-primary/10 px-2 py-1 rounded-lg inline-block">✓ Mevcut sınıfınız</div>}
            </div>
          );
        })}
      </div>

      <SectionTitle icon="💸" title="Vergi İadesi Tahmini" sub="Steuererklärung — İş Giderleri" />
      <GlassCard className="p-4 space-y-4">
        <div>
          <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Brüt Yıllık Gelir</label>
          <input type="number" value={refundGross*12} onChange={e=>setRefundGross(+e.target.value/12)}
            className="w-full mt-2 bg-muted rounded-xl px-4 py-3 text-lg font-extrabold focus:outline-none focus:ring-2 focus:ring-primary" />
        </div>
        <div>
          <div className="flex justify-between mb-1">
            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Gerçek İş Giderleri (Werbungskosten)</label>
            <span className="text-xs font-bold">{fmt(actualExpenses)}</span>
          </div>
          <input type="range" min={1230} max={15000} step={100} value={actualExpenses} onChange={e=>setActualExpenses(+e.target.value)} className="w-full accent-primary" />
          <p className="text-[10px] text-muted-foreground mt-0.5">Standart: €1.230 · Fazla: {fmt(Math.max(0,actualExpenses-1230))}</p>
        </div>
        <div className="p-4 rounded-2xl" style={{ background:"linear-gradient(135deg,#F0B429,#FBBF24)" }}>
          <p className="text-amber-900 text-[10px] font-extrabold uppercase tracking-wider mb-1">Tahmini Vergi İadesi</p>
          <p className="text-3xl font-extrabold text-amber-900">{fmtDec(savedTax)}</p>
          <p className="text-amber-800 text-[11px] mt-1">Fazla gider: {fmt(Math.max(0,actualExpenses-1230))} × {pct(standardR.taxRate)}</p>
        </div>
      </GlassCard>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// TAB 6 — Simülasyon (Salary Growth + Cost of Living + Family Benefits)
// ══════════════════════════════════════════════════════════════════════════════
function SimulationTab({ calc }: { calc: CalcState }) {
  const [annualRaise, setAnnualRaise] = useState(3);
  const [years, setYears] = useState(10);
  const [selectedCity, setSelectedCity] = useState("München");

  const simData = Array.from({ length: years }, (_, i) => {
    const g = calc.gross * Math.pow(1 + annualRaise / 100, i + 1);
    const r = calcNetSalary(g, calc.taxClass, calc.kirchensteuer, calc.hasChildren, calc.state);
    return { year: `${new Date().getFullYear() + i + 1}`, gross: +g.toFixed(0), net: +r.net.toFixed(0) };
  });

  const city = COST_OF_LIVING.find(c => c.city === selectedCity)!;
  const netAfterCosts = calcNetSalary(calc.gross, calc.taxClass, calc.kirchensteuer, calc.hasChildren, calc.state).net - (city?.total ?? 0);

  return (
    <div className="space-y-5">
      <SectionTitle icon="📈" title="Maaş Artış Simülasyonu" />
      <GlassCard className="p-4 space-y-4">
        <div>
          <div className="flex justify-between mb-1">
            <label className="text-xs font-medium">Yıllık Artış Oranı</label>
            <span className="text-sm font-extrabold text-primary">%{annualRaise}</span>
          </div>
          <input type="range" min={0} max={15} step={0.5} value={annualRaise} onChange={e=>setAnnualRaise(+e.target.value)} className="w-full accent-primary" />
        </div>
        <div>
          <div className="flex justify-between mb-1">
            <label className="text-xs font-medium">Projeksiyon Yılı</label>
            <span className="text-sm font-extrabold text-primary">{years} yıl</span>
          </div>
          <input type="range" min={1} max={20} value={years} onChange={e=>setYears(+e.target.value)} className="w-full accent-primary" />
        </div>
      </GlassCard>

      <GlassCard className="p-4">
        <ResponsiveContainer width="100%" height={210}>
          <AreaChart data={simData}>
            <defs>
              <linearGradient id="gradGross" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={C.net} stopOpacity={0.25}/><stop offset="95%" stopColor={C.net} stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="gradNet" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={C.gold} stopOpacity={0.3}/><stop offset="95%" stopColor={C.gold} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
            <XAxis dataKey="year" tick={{ fontSize:9 }} axisLine={false} tickLine={false} interval={Math.floor(years/5)} />
            <YAxis tick={{ fontSize:10 }} tickFormatter={v=>`€${(v/1000).toFixed(0)}k`} axisLine={false} tickLine={false} />
            <Tooltip formatter={(v: number) => fmt(v)} />
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize:10 }} />
            <Area type="monotone" dataKey="gross" name="Brüt" stroke={C.net} fill="url(#gradGross)" strokeWidth={2} />
            <Area type="monotone" dataKey="net"   name="Net"  stroke={C.gold} fill="url(#gradNet)"  strokeWidth={2.5} />
          </AreaChart>
        </ResponsiveContainer>
        {simData.length > 0 && (
          <div className="flex gap-4 mt-2 p-3 bg-muted/40 rounded-xl">
            <div className="text-center flex-1">
              <p className="text-[10px] text-muted-foreground">{years}. Yıl Brüt</p>
              <p className="font-extrabold text-sm">{fmt(simData[simData.length-1]?.gross ?? 0)}</p>
            </div>
            <div className="w-px bg-border" />
            <div className="text-center flex-1">
              <p className="text-[10px] text-muted-foreground">{years}. Yıl Net</p>
              <p className="font-extrabold text-sm text-amber-500">{fmt(simData[simData.length-1]?.net ?? 0)}</p>
            </div>
            <div className="w-px bg-border" />
            <div className="text-center flex-1">
              <p className="text-[10px] text-muted-foreground">Toplam Artış</p>
              <p className="font-extrabold text-sm text-emerald-500">+{pct(annualRaise * years)}</p>
            </div>
          </div>
        )}
      </GlassCard>

      <SectionTitle icon="🏙️" title="Şehre Göre Geçim Maliyeti" sub="Aylık tahmini gider (€)" />
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 scrollbar-hide">
        {COST_OF_LIVING.map(c => (
          <button key={c.city} onClick={() => setSelectedCity(c.city)}
            className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${selectedCity===c.city ? "bg-primary text-primary-foreground shadow" : "bg-muted text-muted-foreground"}`}>
            {c.city}
          </button>
        ))}
      </div>

      {city && (
        <GlassCard className="p-4">
          <p className="text-sm font-extrabold mb-3">{city.city} — Aylık Gider</p>
          {[
            { label:"🏠 Kira (1BR)", v: city.rent1br },
            { label:"🛒 Market", v: city.groceries },
            { label:"🚌 Ulaşım", v: city.transport },
            { label:"💪 Spor Salonu", v: city.gym },
          ].map(row => (
            <div key={row.label} className="flex justify-between py-2 border-b last:border-0 text-sm">
              <span className="text-muted-foreground">{row.label}</span>
              <span className="font-bold">{fmtDec(row.v)}</span>
            </div>
          ))}
          <div className="mt-3 p-3 rounded-xl flex justify-between" style={{ background: netAfterCosts>0 ? "linear-gradient(135deg,#dcfce7,#bbf7d0)" : "linear-gradient(135deg,#fee2e2,#fecaca)" }}>
            <span className={`text-sm font-bold ${netAfterCosts>0 ? "text-emerald-800" : "text-red-800"}`}>
              Net − Gider = Tasarruf
            </span>
            <span className={`font-extrabold ${netAfterCosts>0 ? "text-emerald-700" : "text-red-700"}`}>
              {fmtDec(netAfterCosts)}
            </span>
          </div>
        </GlassCard>
      )}

      <SectionTitle icon="👨‍👩‍👧" title="Aile Yardımları (Familienleistungen)" />
      <div className="space-y-2">
        {FAMILY_BENEFITS.map(b => (
          <div key={b.name} className="bg-card border rounded-2xl p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2 mb-1">
              <p className="font-bold text-sm">{b.nameTR}</p>
              <span className="shrink-0 text-xs font-bold bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">{b.amount}</span>
            </div>
            <p className="text-[11px] text-muted-foreground">{b.name} — {b.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// TAB 7 — Bilgi Merkezi (Haberler, Rehberler, SSS, Bordro)
// ══════════════════════════════════════════════════════════════════════════════
function KnowledgeTab() {
  const [view, setView] = useState<"haberler"|"rehber"|"sss"|"bordro">("haberler");
  const [openFaq, setOpenFaq] = useState<number|null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [payView, setPayView] = useState<"upload"|"analysis"|"history"|"glossary">("history");

  const filtered = PAYROLL_TERMS.filter(t =>
    t.de.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.tr.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.def.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-4">
      {/* Main sub-tab nav */}
      <div className="grid grid-cols-4 gap-1.5">
        {([
          { id:"haberler", icon:"📰", label:"Haberler"  },
          { id:"rehber",   icon:"📚", label:"Rehberler" },
          { id:"sss",      icon:"❓", label:"SSS"        },
          { id:"bordro",   icon:"📄", label:"Bordro"    },
        ] as {id:typeof view;icon:string;label:string}[]).map(b=>(
          <button key={b.id} onClick={()=>setView(b.id)}
            className={`py-2.5 rounded-xl text-[11px] font-bold transition-all flex flex-col items-center gap-0.5 ${view===b.id?"bg-primary text-primary-foreground shadow":"bg-muted text-muted-foreground hover:text-foreground"}`}>
            <span className="text-base">{b.icon}</span>{b.label}
          </button>
        ))}
      </div>

      {/* ── Haberler ─────────────────────────────────── */}
      {view === "haberler" && (
        <div className="space-y-3">
          <p className="text-[11px] text-muted-foreground">Almanya'daki vergi, çalışma hukuku ve sosyal haklar haberleri</p>
          {MOCK_NEWS.map(n=>(
            <div key={n.id} className="bg-card border rounded-2xl p-4 shadow-sm">
              <div className="flex items-start justify-between gap-2 mb-2">
                <p className="text-sm font-bold leading-snug flex-1">{n.title}</p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${n.tagColor}`}>{n.tag}</span>
                <span className="text-[10px] text-muted-foreground">{n.source}</span>
                <span className="text-[10px] text-muted-foreground">·</span>
                <span className="text-[10px] text-muted-foreground">{n.date}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Rehberler ────────────────────────────────── */}
      {view === "rehber" && (
        <div className="space-y-2.5">
          <p className="text-[11px] text-muted-foreground">Almanya'da çalışma ve vergi konularında kapsamlı rehberler</p>
          {GUIDES.map(g=>(
            <div key={g.id} className="bg-card border rounded-2xl p-4 shadow-sm flex items-center gap-3 hover:shadow-md transition-shadow cursor-pointer group">
              <div className="w-11 h-11 rounded-xl bg-primary/8 flex items-center justify-center text-xl shrink-0">
                {g.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm line-clamp-2 group-hover:text-primary transition-colors">{g.title}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] font-bold bg-muted px-2 py-0.5 rounded-full text-muted-foreground">{g.category}</span>
                  <span className="text-[10px] text-muted-foreground">{g.readMin} dk okuma</span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0"/>
            </div>
          ))}
        </div>
      )}

      {/* ── SSS (FAQ) ────────────────────────────────── */}
      {view === "sss" && (
        <div className="space-y-2">
          <p className="text-[11px] text-muted-foreground mb-3">En sık sorulan maaş, vergi ve çalışma hakkı soruları</p>
          {FAQ_ITEMS.map((faq,i)=>(
            <div key={i} className="bg-card border rounded-2xl overflow-hidden shadow-sm">
              <button onClick={()=>setOpenFaq(openFaq===i?null:i)}
                className="w-full flex items-center justify-between p-4 text-left gap-3">
                <p className="text-sm font-bold flex-1">{faq.q}</p>
                <div className={`w-6 h-6 rounded-full bg-muted flex items-center justify-center shrink-0 transition-transform ${openFaq===i?"rotate-180":""}`}>
                  <ChevronRight className="w-3.5 h-3.5 rotate-90"/>
                </div>
              </button>
              {openFaq===i && (
                <div className="px-4 pb-4 border-t bg-muted/30 pt-3">
                  <p className="text-sm text-muted-foreground leading-relaxed">{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ── Bordro (upload / AI / history / glossary) ── */}
      {view === "bordro" && (
        <div className="space-y-4">
          <div className="grid grid-cols-4 gap-1.5">
            {([
              {id:"upload"   as const, icon:"📤", label:"Yükle"    },
              {id:"analysis" as const, icon:"🤖", label:"AI Analiz"},
              {id:"history"  as const, icon:"📂", label:"Geçmiş"   },
              {id:"glossary" as const, icon:"📚", label:"Sözlük"   },
            ] as {id:typeof payView;icon:string;label:string}[]).map(b=>(
              <button key={b.id} onClick={()=>setPayView(b.id)}
                className={`py-2.5 rounded-xl text-[11px] font-bold transition-all flex flex-col items-center gap-0.5 ${payView===b.id?"bg-primary text-primary-foreground shadow":"bg-muted text-muted-foreground"}`}>
                <span className="text-base">{b.icon}</span>{b.label}
              </button>
            ))}
          </div>

          {payView === "upload" && (
            <div className="space-y-4">
              <div className="border-2 border-dashed border-primary/30 rounded-3xl p-10 flex flex-col items-center gap-4 bg-primary/3 hover:border-primary/60 transition-colors cursor-pointer">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                  <Upload className="w-8 h-8 text-primary"/>
                </div>
                <div className="text-center">
                  <p className="font-bold text-base">Bordronuzu Yükleyin</p>
                  <p className="text-sm text-muted-foreground mt-1">PDF, JPG veya PNG — maks. 10 MB</p>
                </div>
                <button className="bg-primary text-primary-foreground px-6 py-2.5 rounded-xl font-bold text-sm shadow-md hover:opacity-90 transition-opacity">Dosya Seç</button>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {(["PDF Bordro","Fotoğraf","Bankacılık"] as const).map(m=>(
                  <div key={m} className="bg-card border rounded-2xl p-3 text-center shadow-sm">
                    <div className="w-10 h-10 rounded-xl bg-muted mx-auto mb-2 flex items-center justify-center text-xl">
                      {m==="PDF Bordro"?"📄":m==="Fotoğraf"?"📷":"🏦"}
                    </div>
                    <p className="text-[11px] font-bold">{m}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {payView === "analysis" && (
            <div className="space-y-4">
              <div className="rounded-3xl overflow-hidden" style={{background:"linear-gradient(135deg,#0A1628,#1B3A7A)"}}>
                <div className="p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-2xl bg-secondary/20 flex items-center justify-center">
                      <Sparkles className="w-5 h-5 text-secondary"/>
                    </div>
                    <div>
                      <p className="text-white font-extrabold">AI Bordro Analizi</p>
                      <p className="text-white/60 text-xs">Haziran 2025 — Mock Analiz</p>
                    </div>
                  </div>
                  <div className="space-y-2.5">
                    {[
                      {icon:"✅",text:"Brüt maaşınız doğru hesaplanmış (€4.200)",color:"text-emerald-300"},
                      {icon:"✅",text:"Rentenversicherung %9.3 oranında kesilmiş",color:"text-emerald-300"},
                      {icon:"⚠️",text:"Kirchensteuer kesintisi beklenenden yüksek",color:"text-amber-300"},
                      {icon:"💡",text:"Werbungskosten beyan ederek Lohnsteuer azaltılabilir",color:"text-blue-300"},
                      {icon:"💡",text:"Betriebliche Altersvorsorge ile vergi tasarrufu mümkün",color:"text-blue-300"},
                    ].map((item,i)=>(
                      <div key={i} className={`flex items-start gap-2.5 ${item.color}`}>
                        <span className="text-base shrink-0">{item.icon}</span>
                        <span className="text-sm">{item.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="h-1" style={{background:"linear-gradient(90deg,#F0B429,#FBBF24,#F0B429)"}}/>
              </div>
            </div>
          )}

          {payView === "history" && (
            <div className="space-y-2">
              {MOCK_PAYROLL_HISTORY.map((h,i)=>(
                <div key={i} className="bg-card border rounded-2xl p-4 shadow-sm flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5 text-primary"/>
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-sm">{h.month}</p>
                    <div className="flex gap-3 text-[11px] text-muted-foreground mt-0.5">
                      <span>Brüt {fmt(h.gross)}</span><span>·</span><span>Net {fmt(h.net)}</span><span>·</span><span>{h.ot}sa OT</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-extrabold text-primary">{fmt(h.net)}</p>
                    <button className="text-[10px] text-muted-foreground flex items-center gap-0.5 mt-0.5 ml-auto">
                      <Download className="w-3 h-3"/>PDF
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {payView === "glossary" && (
            <div className="space-y-3">
              <input value={searchTerm} onChange={e=>setSearchTerm(e.target.value)} placeholder="Terim ara... (Türkçe veya Almanca)"
                className="w-full bg-muted border-0 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"/>
              <div className="space-y-2">
                {filtered.map(t=>(
                  <div key={t.de} className="bg-card border rounded-2xl p-4 shadow-sm">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <p className="font-extrabold text-sm text-primary">{t.de}</p>
                      <p className="font-bold text-sm shrink-0">{t.tr}</p>
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">{t.def}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ══════════════════════════════════════════════════════════════════════════════
export default function MaasHesaplama() {
  const [activeTab, setActiveTab] = useState<TabId>("dashboard");
  const [calc, setCalc] = useState<CalcState>({
    gross: 4200, taxClass: 1, state: "BY",
    kirchensteuer: false, hasChildren: true,
  });

  const r = useMemo(() => calcNetSalary(calc.gross, calc.taxClass, calc.kirchensteuer, calc.hasChildren, calc.state), [calc]);

  return (
    <div className="flex flex-col w-full min-h-screen bg-background">
      {/* ── Hero Header ─────────────────────────────────── */}
      <div className="relative overflow-hidden" style={{ background:"linear-gradient(135deg,#0A1628 0%,#1B3A7A 55%,#243D73 100%)" }}>
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage:"radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize:"28px 28px" }} />
        <div className="relative px-5 pt-5 pb-6">
          <div className="flex items-center justify-between mb-4">
            <Link href="/" className="flex items-center gap-2 text-white/70 hover:text-white transition-colors">
              <ChevronLeft className="w-5 h-5" /><span className="text-sm font-medium">Ana Sayfa</span>
            </Link>
            <div className="flex items-center gap-1.5 bg-secondary/20 rounded-full px-3 py-1">
              <Star className="w-3.5 h-3.5 text-secondary" />
              <span className="text-[11px] font-bold text-secondary">Premium</span>
            </div>
          </div>
          <p className="text-[10px] font-extrabold tracking-widest text-secondary uppercase mb-1">Maaş & Vergi Merkezi</p>
          <h1 className="text-2xl font-extrabold text-white mb-1">Maaş & Vergi Merkezi</h1>
          <p className="text-white/50 text-xs mb-5">Almanya için kapsamlı maaş analizi</p>

          {/* Quick stats */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { label:"NET Aylık", val: fmt(r.net) },
              { label:"Vergi Oranı", val: pct(r.effectiveRate) },
              { label:"Yıllık Net", val: fmt(r.netAnnual) },
            ].map(s => (
              <div key={s.label} className="bg-white/8 backdrop-blur-sm rounded-2xl px-3 py-2.5 text-center border border-white/10">
                <p className="text-white font-extrabold text-sm">{s.val}</p>
                <p className="text-white/50 text-[9px] mt-0.5 uppercase tracking-wide">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Tab Bar ─────────────────────────────────────── */}
      <div className="sticky top-0 z-40 bg-background/96 backdrop-blur-xl border-b px-4 pt-3">
        <div className="flex gap-1.5 overflow-x-auto scrollbar-hide pb-3">
          {TABS.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-200 ${activeTab===tab.id ? "bg-primary text-primary-foreground shadow-sm shadow-primary/30" : "text-muted-foreground hover:text-foreground hover:bg-muted"}`}>
              <span className="text-sm">{tab.icon}</span>{tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Tab Content ─────────────────────────────────── */}
      <div className="flex-1 px-4 py-4 pb-28 animate-in fade-in duration-300">
        {activeTab === "dashboard"   && <DashboardTab  calc={calc} setActiveTab={setActiveTab} />}
        {activeTab === "calculator"  && <CalculatorTab calc={calc} setCalc={setCalc} />}
        {activeTab === "overtime"    && <OvertimeTab   calc={calc} />}
        {activeTab === "vacation"    && <VacationTab />}
        {activeTab === "taxes"       && <TaxTab        calc={calc} />}
        {activeTab === "simulation"  && <SimulationTab calc={calc} />}
        {activeTab === "bilgi"        && <KnowledgeTab />}
      </div>
    </div>
  );
}
