import { useAiChat } from "@workspace/api-client-react";
import { useState, useRef, useEffect } from "react";
import { Bot, User, Send, Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AssistantPage() {
  const [messages, setMessages] = useState<Array<{role: 'user'|'assistant', content: string}>>([
    { role: 'assistant', content: "Merhaba! Ben GurbetOne Asistan. Almanya'daki yaşamınız, resmi işlemler, platform kullanımı veya aklınıza takılan herhangi bir konu hakkında size nasıl yardımcı olabilirim?" }
  ]);
  const [input, setInput] = useState("");
  const endOfMessagesRef = useRef<HTMLDivElement>(null);
  
  const chatMutation = useAiChat();

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || chatMutation.isPending) return;

    const userMessage = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);

    chatMutation.mutate(
      { data: { message: userMessage } },
      {
        onSuccess: (res) => {
          setMessages(prev => [...prev, { role: 'assistant', content: res.reply }]);
        },
        onError: () => {
          setMessages(prev => [...prev, { role: 'assistant', content: "Üzgünüm, bir hata oluştu. Lütfen tekrar deneyin." }]);
        }
      }
    );
  };

  return (
    <div className="h-[calc(100dvh-4rem)] md:h-[calc(100dvh-7.5rem)] flex flex-col bg-muted/20">
      <div className="bg-card border-b p-4 flex items-center gap-4 shrink-0">
        <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center">
          <Bot className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-bold text-lg leading-tight">AI Asistan</h1>
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-500 block"></span> 7/24 Aktif
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-4 max-w-3xl ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}>
            <div className={`w-10 h-10 rounded-full shrink-0 flex items-center justify-center ${msg.role === 'user' ? 'bg-primary text-white' : 'bg-card border text-primary shadow-sm'}`}>
              {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
            </div>
            <div className={`p-4 rounded-2xl ${msg.role === 'user' ? 'bg-primary text-primary-foreground rounded-tr-sm' : 'bg-card border rounded-tl-sm shadow-sm'}`}>
              <div className="whitespace-pre-wrap leading-relaxed text-sm md:text-base">
                {msg.content}
              </div>
            </div>
          </div>
        ))}
        {chatMutation.isPending && (
           <div className="flex gap-4 max-w-3xl mr-auto">
            <div className="w-10 h-10 rounded-full shrink-0 flex items-center justify-center bg-card border text-primary shadow-sm">
              <Bot className="w-5 h-5" />
            </div>
            <div className="p-4 rounded-2xl bg-card border rounded-tl-sm shadow-sm flex items-center gap-2 text-muted-foreground">
              <Loader2 className="w-5 h-5 animate-spin" /> Yanıtlıyor...
            </div>
          </div>
        )}
        <div ref={endOfMessagesRef} />
      </div>

      <div className="p-4 bg-card border-t shrink-0">
        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto relative flex items-center">
          <input 
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Mesajınızı yazın..."
            className="w-full h-14 pl-6 pr-16 rounded-full border-2 bg-muted/30 focus:bg-background focus:border-primary focus:ring-0 outline-none transition-all"
            disabled={chatMutation.isPending}
          />
          <Button 
            type="submit" 
            size="icon" 
            className="absolute right-2 h-10 w-10 rounded-full"
            disabled={!input.trim() || chatMutation.isPending}
          >
            <Send className="w-5 h-5" />
          </Button>
        </form>
        <div className="text-center mt-2 text-xs text-muted-foreground">
          AI Asistan hatalı bilgi verebilir. Kritik kararlar öncesi doğrulama yapın.
        </div>
      </div>
    </div>
  );
}
