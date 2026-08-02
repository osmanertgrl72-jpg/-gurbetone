import React, { useState, useRef, useEffect } from "react";
import { Link } from "wouter";
import { ChevronLeft, Send, Bot, User, Sparkles, RefreshCw } from "lucide-react";

interface Message { role: "user" | "bot"; text: string; time: string }

const QUICK = [
  "Almanya'da vergi sınıfım ne anlama geliyor?",
  "Kindergeld nasıl alınır?",
  "Türkiye'ye sınır geçişinde hangi belgeler lazım?",
  "Almanca bilmeden iş bulabilir miyim?",
  "Krankenversicherung (sağlık sigortası) nasıl işler?",
  "Mietkaution (depozito) ne kadar olmalı?",
];

const ANSWERS: Record<string, string> = {
  "vergi sınıf": `Almanya'da 6 vergi sınıfı (Steuerklasse) vardır:\n\n• **Sınıf 1** — Bekar, boşanmış veya dul\n• **Sınıf 2** — Yalnız ebeveyn\n• **Sınıf 3** — Evli, yüksek gelirli eş\n• **Sınıf 4** — Evli, eşit gelir\n• **Sınıf 5** — Evli, düşük gelirli eş (3 ile birlikte)\n• **Sınıf 6** — İkinci iş\n\nEn avantajlısı genellikle evli çiftler için 3/5 kombinasyonu. Değiştirmek için Finanzamt'a başvurun.`,
  "kindergeld": `**Kindergeld (Çocuk Parası) Başvurusu:**\n\nMiktar: Her çocuk için aylık **€255**\n\n📋 Gerekli belgeler:\n• Çocuğun doğum belgesi (Türkçe + apostilli Almanca çeviri)\n• Pasaport kopyaları\n• Almanya'da ikamet belgesi (Anmeldung)\n• IBAN banka bilgisi\n\n📍 Başvuru yeri: **Familienkasse** (İş Ajansı / Agentur für Arbeit)\n\nOnay süreci 4-8 hafta sürebilir. Online: familienkasse.de`,
  "sınır geçiş": `**Almanya-Türkiye Araç Geçişi için Belgeler:**\n\n🚗 Araç belgeleri:\n• Araç ruhsatı (Zulassungsbescheinigung)\n• Yeşil kart sigortası (tüm güzergah ülkelerini kapsamalı)\n• Vignette (Avusturya, İsviçre için)\n\n👤 Kişisel belgeler:\n• Geçerli pasaport\n• Oturma izni (Aufenthaltstitel)\n\n⏱️ Ortalama süre: 22-28 saat (mola dahil)\n📍 Ana güzergah: Almanya → Avusturya → Slovenya → Hırvatistan → Sırbistan → Bulgaristan → Türkiye`,
  "iş bul": `**Almanca Bilmeden İş Bulma:**\n\n✅ Almanca gerektirmeyen sektörler:\n• Lojistik & depo (Amazon, DHL vb.)\n• Temizlik & bina hizmetleri\n• İnşaat & montaj\n• Yiyecek üretimi\n• Tarım & hasat\n\n📱 İş bulma siteleri:\n• Indeed.de\n• Stepstone.de\n• Arbeitsagentur.de\n\n💡 Öneri: A1 seviyesi bile Almanca öğrenmek iş imkânlarını 3x artırır. Volkshochschule (halk üniversiteleri) ücretsiz kurslar sunar.`,
  "krankenversicherung": `**Almanya Sağlık Sigortası:**\n\n🏥 İki tür sigorta:\n• **Gesetzlich (GKV)** — Devlet: AOK, TK, Barmer vb. Gelirin ~%14.6'sı, işveren yarısını öder\n• **Privat (PKV)** — Özel: Daha iyi hizmet, yüksek gelirde tercih\n\n👨‍👩‍👧 Aile üyeleri: Eş ve çocuklar ekstra ücret ödemeden sigorta kapsamına girer (GKV)\n\n📋 İşe başlarken işvereniniz sizi otomatik kaydeder. İlk kayıtta Krankenkasse seçimi yaparsınız.`,
  "mietkaution": `**Almanya'da Kira Depozito (Mietkaution):**\n\n💰 Yasal sınır: **Aylık kiranın en fazla 3 katı**\n\nÖrnek: Aylık kira €1.000 ise maksimum depozito €3.000\n\n📋 Depozito ödeme yöntemleri:\n• Nakit (tavsiye edilmez)\n• Banka havalesi\n• **Kautionskonto** — Ayrı bir hesapta tutulur, faiz size aittir\n\n⚠️ Önemli: Depozitoyu ayrı bir hesaba yatırın. Çıkışta hasar yoksa tam iade alırsınız. İtiraz için 6 ay süreniz var.`,
};

function getBotReply(text: string): string {
  const lower = text.toLowerCase();
  for (const [key, answer] of Object.entries(ANSWERS)) {
    if (key.split(" ").every(w => lower.includes(w))) return answer;
  }
  return `Sorunuzu aldım! Şu an AI asistan entegrasyonu geliştirme aşamasında. Ancak şu konularda bilgi verebilirim:\n\n• Vergi sınıfları\n• Kindergeld başvurusu\n• Sınır geçiş belgeleri\n• İş bulma rehberi\n• Sağlık sigortası\n• Kira depozito\n\nYukarıdaki hazır sorulardan birini seçin veya Maaş & Vergi bölümümüzü ziyaret edin.`;
}

function fmt(d: Date) {
  return d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
}

function BotText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <span className="whitespace-pre-wrap text-sm leading-relaxed">
      {parts.map((p, i) =>
        p.startsWith("**") && p.endsWith("**")
          ? <strong key={i}>{p.slice(2, -2)}</strong>
          : <span key={i}>{p}</span>
      )}
    </span>
  );
}

export default function AssistantPage() {
  const [messages, setMessages] = useState<Message[]>([
    { role: "bot", text: "Merhaba! 👋 Ben GurbetOne AI Asistan. Almanya'daki yaşamınızla ilgili sorularınızı Türkçe sorabilirsiniz.\n\nVergi, sağlık sigortası, kira, iş bulma, sınır geçişi ve daha fazlası hakkında yardımcı olabilirim.", time: fmt(new Date()) },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function send(text: string) {
    if (!text.trim() || loading) return;
    const now = new Date();
    setMessages(m => [...m, { role: "user", text: text.trim(), time: fmt(now) }]);
    setInput("");
    setLoading(true);
    setTimeout(() => {
      setMessages(m => [...m, { role: "bot", text: getBotReply(text), time: fmt(new Date()) }]);
      setLoading(false);
    }, 800);
  }

  return (
    <div className="flex flex-col w-full h-screen bg-background">
      {/* Header */}
      <div className="bg-primary px-4 pt-4 pb-4 flex items-center gap-3 shadow-md shrink-0">
        <Link href="/" className="p-2 -ml-1 rounded-full bg-white/10 text-white">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center shrink-0">
          <Bot className="w-5 h-5 text-amber-900" />
        </div>
        <div className="flex-1">
          <h1 className="text-base font-extrabold text-white leading-tight">GurbetOne Asistan</h1>
          <p className="text-white/60 text-[11px]">Almanya'da yaşam rehberi</p>
        </div>
        <button onClick={() => setMessages([{role:"bot",text:"Sohbet sıfırlandı. Nasıl yardımcı olabilirim?",time:fmt(new Date())}])}
          className="p-2 rounded-full bg-white/10 text-white">
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-2.5 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
            <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${msg.role === "bot" ? "bg-primary" : "bg-secondary"}`}>
              {msg.role === "bot" ? <Bot className="w-3.5 h-3.5 text-white" /> : <User className="w-3.5 h-3.5 text-amber-900" />}
            </div>
            <div className={`max-w-[78%] ${msg.role === "user" ? "items-end" : "items-start"} flex flex-col gap-0.5`}>
              <div className={`px-3.5 py-2.5 rounded-2xl ${msg.role === "bot" ? "bg-card border rounded-tl-sm" : "bg-primary text-white rounded-tr-sm"}`}>
                {msg.role === "bot" ? <BotText text={msg.text} /> : <span className="text-sm">{msg.text}</span>}
              </div>
              <span className="text-[10px] text-muted-foreground px-1">{msg.time}</span>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-2.5">
            <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center shrink-0">
              <Bot className="w-3.5 h-3.5 text-white" />
            </div>
            <div className="bg-card border px-3.5 py-3 rounded-2xl rounded-tl-sm">
              <div className="flex gap-1">
                {[0,1,2].map(i => <div key={i} className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce" style={{animationDelay:`${i*0.15}s`}} />)}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick questions */}
      {messages.length <= 2 && (
        <div className="px-4 pb-2 shrink-0">
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> Hızlı Sorular
          </p>
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {QUICK.map((q, i) => (
              <button key={i} onClick={() => send(q)}
                className="shrink-0 text-[11px] font-bold bg-primary/8 text-primary border border-primary/15 px-3 py-2 rounded-xl hover:bg-primary/15 transition-colors whitespace-nowrap max-w-[180px] truncate">
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="px-4 pb-6 pt-2 border-t bg-background shrink-0">
        <div className="flex gap-2 items-end">
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
            placeholder="Sorunuzu yazın..."
            rows={1}
            className="flex-1 resize-none bg-muted/60 rounded-2xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/30 border border-transparent focus:border-primary/20 leading-snug max-h-24"
          />
          <button onClick={() => send(input)} disabled={!input.trim() || loading}
            className="w-11 h-11 rounded-2xl bg-primary text-white flex items-center justify-center shrink-0 disabled:opacity-40 hover:bg-primary/90 transition-colors">
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
