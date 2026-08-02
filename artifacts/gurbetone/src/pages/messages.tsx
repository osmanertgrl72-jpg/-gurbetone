import React, { useState, useEffect, useRef } from "react";
import { Link } from "wouter";
import { ChevronLeft, Send, MessageSquare, ArrowLeft, Circle } from "lucide-react";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";
const MY_ID = 1; // gerçek auth bağlandığında context'ten alınacak

interface Conversation {
  id: number;
  participant1Id: number;
  participant2Id: number;
  lastMessage: string | null;
  updatedAt: string;
  participants: { id: number; name: string; avatar: string | null }[];
  unreadCount: number;
}

interface Message {
  id: number;
  conversationId: number;
  senderId: number;
  content: string;
  read: boolean;
  createdAt: string;
}

function timeAgo(s: string) {
  const d = Math.floor((Date.now() - new Date(s).getTime()) / 60000);
  if (d < 1)   return "Şimdi";
  if (d < 60)  return `${d}dk`;
  if (d < 1440) return `${Math.floor(d/60)}sa`;
  return new Date(s).toLocaleDateString("tr-TR", { day:"2-digit", month:"short" });
}

function Avatar({ name, size="w-12 h-12" }: { name: string; size?: string }) {
  const colors = ["bg-blue-500","bg-emerald-500","bg-amber-500","bg-rose-500","bg-purple-500","bg-indigo-500"];
  const color  = colors[name.charCodeAt(0) % colors.length];
  return (
    <div className={`${size} ${color} rounded-full flex items-center justify-center text-white font-extrabold text-sm shrink-0`}>
      {name.charAt(0).toUpperCase()}
    </div>
  );
}

export default function MessagesPage() {
  const [conversations, setConvs] = useState<Conversation[]>([]);
  const [activeConv, setActive]   = useState<Conversation | null>(null);
  const [messages, setMessages]   = useState<Message[]>([]);
  const [input, setInput]         = useState("");
  const [loading, setLoading]     = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch(`${BASE}/api/conversations?userId=${MY_ID}`)
      .then(r => r.json()).then(d => setConvs(Array.isArray(d) ? d : [])).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!activeConv) return;
    fetch(`${BASE}/api/conversations/${activeConv.id}/messages`)
      .then(r => r.json()).then(d => setMessages(Array.isArray(d) ? d : []));
  }, [activeConv]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function send() {
    if (!input.trim() || !activeConv) return;
    const text = input.trim();
    setInput("");
    const r = await fetch(`${BASE}/api/conversations/${activeConv.id}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: text, senderId: MY_ID }),
    });
    if (r.ok) {
      const msg = await r.json();
      setMessages(prev => [...prev, msg]);
      setConvs(prev => prev.map(c => c.id === activeConv.id ? { ...c, lastMessage: text, updatedAt: new Date().toISOString() } : c));
    }
  }

  const other = (c: Conversation) => c.participants[0] ?? { id: 0, name: "Kullanıcı", avatar: null };

  /* ── Konuşma detay görünümü ─────────────────────────────────── */
  if (activeConv) {
    const otherUser = other(activeConv);
    return (
      <div className="flex flex-col w-full h-screen bg-muted/10">
        {/* Header */}
        <div className="bg-background border-b px-4 py-3 flex items-center gap-3 sticky top-0 z-10">
          <button onClick={() => setActive(null)} className="p-2 -ml-1 bg-muted rounded-full">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <Avatar name={otherUser.name} size="w-9 h-9" />
          <div>
            <p className="font-extrabold text-sm">{otherUser.name}</p>
            <p className="text-[10px] text-green-500 font-bold flex items-center gap-1">
              <Circle className="w-2 h-2 fill-green-500" /> Çevrimiçi
            </p>
          </div>
        </div>

        {/* Mesajlar */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          {messages.length === 0 && (
            <div className="text-center text-sm text-muted-foreground py-8">
              Henüz mesaj yok. Merhaba de! 👋
            </div>
          )}
          {messages.map(m => {
            const isMine = m.senderId === MY_ID;
            return (
              <div key={m.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm font-medium leading-relaxed shadow-sm ${
                  isMine
                    ? "bg-primary text-primary-foreground rounded-br-sm"
                    : "bg-background border rounded-bl-sm"
                }`}>
                  <p>{m.content}</p>
                  <p className={`text-[10px] mt-1 ${isMine ? "text-primary-foreground/60" : "text-muted-foreground"}`}>
                    {timeAgo(m.createdAt)}
                  </p>
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="bg-background border-t px-4 py-3 flex gap-2 items-end">
          <textarea
            value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
            placeholder="Mesajınızı yazın…"
            rows={1}
            className="flex-1 bg-muted/50 rounded-2xl px-4 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/40 max-h-32"
            style={{ overflowY: "auto" }}
          />
          <button onClick={send} disabled={!input.trim()}
            className="w-10 h-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-sm disabled:opacity-40 shrink-0">
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  /* ── Konuşma listesi ────────────────────────────────────────── */
  return (
    <div className="flex flex-col w-full min-h-screen bg-muted/20">
      <div className="bg-background pt-4 pb-4 px-5 border-b sticky top-0 z-10 flex items-center gap-3">
        <Link href="/" className="p-2 -ml-2 bg-muted rounded-full hover:bg-muted/80 transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-xl font-extrabold">Mesajlar</h1>
        {conversations.some(c => c.unreadCount > 0) && (
          <span className="ml-auto text-xs font-bold bg-primary text-primary-foreground px-2 py-0.5 rounded-full">
            {conversations.reduce((s, c) => s + c.unreadCount, 0)} yeni
          </span>
        )}
      </div>

      {loading ? (
        <div className="px-5 pt-5 space-y-3">
          {[1,2,3].map(i => (
            <div key={i} className="bg-background rounded-2xl p-4 flex gap-3 border">
              <div className="w-12 h-12 bg-muted rounded-full animate-pulse shrink-0" />
              <div className="flex-1 space-y-2 pt-1">
                <div className="w-1/3 h-4 bg-muted animate-pulse rounded" />
                <div className="w-2/3 h-3 bg-muted animate-pulse rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : conversations.length === 0 ? (
        <div className="flex flex-col items-center justify-center flex-1 py-20 text-center px-5">
          <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mb-6">
            <MessageSquare className="w-10 h-10 text-muted-foreground" />
          </div>
          <h2 className="text-xl font-extrabold mb-2">Mesaj Yok</h2>
          <p className="text-muted-foreground text-sm">
            İlan sahipleriyle mesajlaşmak için ilanları ziyaret edin.
          </p>
          <Link href="/isler" className="mt-5 px-6 py-3 rounded-xl font-bold text-sm text-white"
            style={{background:"linear-gradient(135deg,#1B3A7A,#2563EB)"}}>
            İlanlara Bak
          </Link>
        </div>
      ) : (
        <div className="divide-y bg-background">
          {conversations.map(conv => {
            const otherUser = other(conv);
            return (
              <button key={conv.id} onClick={() => setActive(conv)}
                className="w-full flex items-center gap-3.5 px-5 py-4 hover:bg-muted/30 transition-colors text-left">
                <div className="relative shrink-0">
                  <Avatar name={otherUser.name} />
                  {conv.unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-primary-foreground text-[9px] font-extrabold rounded-full flex items-center justify-center">
                      {conv.unreadCount}
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <p className={`text-sm ${conv.unreadCount > 0 ? "font-extrabold" : "font-bold"}`}>{otherUser.name}</p>
                    <p className="text-[10px] text-muted-foreground shrink-0">{timeAgo(conv.updatedAt)}</p>
                  </div>
                  <p className={`text-xs line-clamp-1 ${conv.unreadCount > 0 ? "text-foreground font-medium" : "text-muted-foreground"}`}>
                    {conv.lastMessage ?? "Konuşma başladı"}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
