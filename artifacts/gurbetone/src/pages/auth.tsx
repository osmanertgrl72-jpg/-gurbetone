import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { useLogin, useRegister } from "@workspace/api-client-react";
import { ChevronLeft, Mail, Lock, User, Globe } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";

export default function AuthPage({ mode = "login" }: { mode?: "login" | "register" }) {
  const [, setLocation] = useLocation();
  const { setUser } = useAuth();
  const isLogin = mode === "login";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  const loginMutation = useLogin({
    mutation: {
      onSuccess: (data) => {
        setUser(data.user);
        setLocation("/");
      }
    }
  });

  const registerMutation = useRegister({
    mutation: {
      onSuccess: (data) => {
        setUser(data.user);
        setLocation("/");
      }
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLogin) {
      loginMutation.mutate({ data: { email, password } });
    } else {
      registerMutation.mutate({ data: { email, password, name, language: "tr" } });
    }
  };

  const isPending = loginMutation.isPending || registerMutation.isPending;

  return (
    <div className="flex flex-col w-full min-h-screen bg-background relative">
      <div className="absolute top-0 w-full z-10 flex p-4">
        <Link href="/" className="w-10 h-10 bg-muted/50 rounded-full flex items-center justify-center text-foreground">
          <ChevronLeft className="w-6 h-6 -ml-0.5" />
        </Link>
      </div>

      <div className="flex-1 flex flex-col justify-center px-6 py-12">
        <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center text-primary-foreground font-bold text-3xl shadow-lg mb-8">
          G
        </div>
        
        <h1 className="text-3xl font-extrabold leading-tight mb-2">
          {isLogin ? "Tekrar Hoş Geldiniz" : "Aramıza Katılın"}
        </h1>
        <p className="text-muted-foreground font-medium mb-8">
          {isLogin ? "GurbetOne'daki hesabınıza giriş yapın." : "Almanya'daki Türklerin buluşma noktasına katılın."}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-muted-foreground ml-1">Ad Soyad</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                  <User className="w-5 h-5 text-muted-foreground" />
                </div>
                <input 
                  type="text" 
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full bg-muted/30 border border-muted-foreground/20 text-foreground h-14 pl-12 pr-4 rounded-2xl focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary font-medium"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-muted-foreground ml-1">E-posta Adresi</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                <Mail className="w-5 h-5 text-muted-foreground" />
              </div>
              <input 
                type="email" 
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-muted/30 border border-muted-foreground/20 text-foreground h-14 pl-12 pr-4 rounded-2xl focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary font-medium"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-muted-foreground ml-1">Şifre</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                <Lock className="w-5 h-5 text-muted-foreground" />
              </div>
              <input 
                type="password" 
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-muted/30 border border-muted-foreground/20 text-foreground h-14 pl-12 pr-4 rounded-2xl focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary font-medium"
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={isPending}
            className="w-full bg-primary text-primary-foreground font-bold text-base h-14 rounded-2xl shadow-lg shadow-primary/30 flex items-center justify-center gap-2 mt-8 disabled:opacity-70"
          >
            {isPending ? "Bekleyiniz..." : (isLogin ? "Giriş Yap" : "Kayıt Ol")}
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-sm text-muted-foreground font-medium">
            {isLogin ? "Hesabınız yok mu?" : "Zaten bir hesabınız var mı?"}
            <Link href={isLogin ? "/kayit" : "/giris"} className="text-primary font-bold ml-2">
              {isLogin ? "Kayıt Ol" : "Giriş Yap"}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}