import { useGetConversations, getGetConversationsQueryKey } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/auth-context";
import { useLocation } from "wouter";
import { MessageSquare, Search, MoreVertical, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export default function MessagesPage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [activeConv, setActiveConv] = useState<number | null>(null);

  if (!user) {
    setLocation("/giris");
    return null;
  }

  const { data: conversations, isLoading } = useGetConversations(
    { query: { queryKey: getGetConversationsQueryKey() } }
  );

  return (
    <div className="h-[calc(100dvh-4rem)] md:h-[calc(100dvh-7.5rem)] flex bg-background">
      
      {/* Sidebar - Conversation List */}
      <div className={`${activeConv ? 'hidden md:flex' : 'flex'} flex-col w-full md:w-80 lg:w-96 border-r shrink-0`}>
        <div className="p-4 border-b">
          <h1 className="text-2xl font-bold font-display mb-4">Mesajlar</h1>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input 
              type="text"
              placeholder="Ara..."
              className="w-full h-10 pl-10 pr-4 rounded-lg bg-muted border-transparent focus:bg-background focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all text-sm"
            />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="p-4 space-y-4">
              {[1,2,3,4].map(i => <div key={i} className="h-16 bg-muted rounded-xl animate-pulse" />)}
            </div>
          ) : conversations?.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p>Henüz bir mesajınız yok.</p>
            </div>
          ) : (
            <div>
              {conversations?.map(conv => {
                const otherUser = conv.participants.find(p => p.id !== user.id);
                return (
                  <button 
                    key={conv.id}
                    onClick={() => setActiveConv(conv.id)}
                    className={`w-full text-left p-4 flex items-start gap-4 border-b transition-colors hover:bg-muted/50 ${activeConv === conv.id ? 'bg-primary/5 border-l-4 border-l-primary' : 'border-l-4 border-l-transparent'}`}
                  >
                    <div className="w-12 h-12 rounded-full bg-muted overflow-hidden shrink-0 flex items-center justify-center font-bold text-muted-foreground text-lg relative">
                      {otherUser?.avatar ? (
                        <img src={otherUser.avatar} alt="" className="w-full h-full object-cover" />
                      ) : (
                        otherUser?.name.charAt(0) || "U"
                      )}
                      {conv.unreadCount ? <div className="absolute top-0 right-0 w-3 h-3 bg-primary rounded-full border-2 border-background"></div> : null}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-baseline mb-1">
                        <span className="font-bold truncate pr-2">{otherUser?.name || "Kullanıcı"}</span>
                        <span className="text-xs text-muted-foreground shrink-0">{new Date(conv.updatedAt).toLocaleDateString()}</span>
                      </div>
                      <p className={`text-sm truncate ${conv.unreadCount ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
                        {conv.lastMessage || "Dosya/Görsel"}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className={`${!activeConv ? 'hidden md:flex' : 'flex'} flex-col flex-1 bg-muted/10`}>
        {activeConv ? (
           <>
             {/* Chat Header */}
             <div className="h-16 border-b bg-card flex items-center justify-between px-4 md:px-6 shrink-0 shadow-sm z-10">
               <div className="flex items-center gap-3">
                 <button className="md:hidden p-2 -ml-2" onClick={() => setActiveConv(null)}>
                   <ChevronLeft className="w-5 h-5" />
                 </button>
                 <div className="font-bold text-lg">Sohbet #{activeConv}</div>
               </div>
               <button className="p-2 text-muted-foreground hover:text-foreground">
                 <MoreVertical className="w-5 h-5" />
               </button>
             </div>
             
             {/* Messages */}
             <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
               {/* Dummy messages for visual completeness since API hook returns full list, not per conversation, would need useGetMessages */}
               <div className="flex gap-4 max-w-2xl mr-auto">
                 <div className="w-8 h-8 rounded-full bg-card border shrink-0"></div>
                 <div className="p-3 rounded-2xl bg-card border rounded-tl-sm shadow-sm text-sm">
                   Merhaba, ilandaki aracın son fiyatı nedir?
                 </div>
               </div>
               <div className="flex gap-4 max-w-2xl ml-auto flex-row-reverse">
                 <div className="w-8 h-8 rounded-full bg-primary text-white shrink-0"></div>
                 <div className="p-3 rounded-2xl bg-primary text-primary-foreground rounded-tr-sm shadow-sm text-sm">
                   Merhaba, ciddi alıcıysanız araç başında küçük bir pazarlık payı var.
                 </div>
               </div>
             </div>

             {/* Input Area */}
             <div className="p-4 bg-card border-t shrink-0">
               <div className="flex items-center gap-2">
                 <input 
                   type="text" 
                   placeholder="Bir mesaj yazın..."
                   className="flex-1 h-12 px-4 rounded-xl bg-muted border-transparent focus:bg-background focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                 />
                 <Button className="h-12 w-12 rounded-xl shrink-0 p-0" size="icon">
                   <Send className="w-5 h-5" />
                 </Button>
               </div>
             </div>
           </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground bg-muted/5">
            <MessageSquare className="w-16 h-16 mb-4 opacity-20" />
            <h2 className="text-xl font-medium text-foreground mb-1">GurbetOne Mesajlar</h2>
            <p>Sohbet başlatmak veya görüntülemek için bir mesaj seçin.</p>
          </div>
        )}
      </div>

    </div>
  );
}

import { ChevronLeft } from "lucide-react";
