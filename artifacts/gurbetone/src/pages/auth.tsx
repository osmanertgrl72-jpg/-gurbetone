import { useState } from "react";
import { useLogin, useRegister } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/auth-context";
import { useLocation, Link } from "wouter";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Mail, Lock, User, ArrowRight } from "lucide-react";

const loginSchema = z.object({
  email: z.string().email("Geçerli bir e-posta adresi girin"),
  password: z.string().min(1, "Şifre gerekli")
});

const registerSchema = z.object({
  name: z.string().min(2, "İsim gerekli"),
  email: z.string().email("Geçerli bir e-posta adresi girin"),
  password: z.string().min(6, "Şifre en az 6 karakter olmalı"),
  language: z.enum(["tr", "de"])
});

export default function AuthPage({ mode = "login" }: { mode: "login" | "register" }) {
  const { setUser } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const loginMutation = useLogin();
  const registerMutation = useRegister();

  const isLogin = mode === "login";

  const loginForm = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" }
  });

  const registerForm = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", language: "tr" }
  });

  const onLoginSubmit = (data: z.infer<typeof loginSchema>) => {
    loginMutation.mutate({ data }, {
      onSuccess: (res) => {
        setUser(res.user);
        setLocation("/");
        toast({ title: "Giriş başarılı", description: `Hoş geldin, ${res.user.name}!` });
      },
      onError: () => {
        toast({ variant: "destructive", title: "Hata", description: "E-posta veya şifre hatalı." });
      }
    });
  };

  const onRegisterSubmit = (data: z.infer<typeof registerSchema>) => {
    registerMutation.mutate({ data }, {
      onSuccess: (res) => {
        setUser(res.user);
        setLocation("/");
        toast({ title: "Kayıt başarılı", description: "Aramıza hoş geldin!" });
      },
      onError: () => {
        toast({ variant: "destructive", title: "Hata", description: "Kayıt işlemi başarısız." });
      }
    });
  };

  return (
    <div className="min-h-[calc(100dvh-4rem)] flex">
      {/* Left Form Side */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md">
          <div className="text-center mb-10">
            <h1 className="text-3xl font-bold font-display mb-2">
              {isLogin ? "Tekrar Hoş Geldiniz" : "Aramıza Katılın"}
            </h1>
            <p className="text-muted-foreground">
              {isLogin 
                ? "Hesabınıza giriş yaparak kaldığınız yerden devam edin."
                : "GurbetOne'ın tüm özelliklerinden yararlanmak için hesap oluşturun."}
            </p>
          </div>

          {isLogin ? (
            <Form {...loginForm}>
              <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-6">
                <FormField control={loginForm.control} name="email" render={({ field }) => (
                  <FormItem>
                    <FormLabel>E-posta</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input placeholder="ornek@email.com" className="pl-10 h-12 rounded-xl" {...field} />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={loginForm.control} name="password" render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between">
                      <FormLabel>Şifre</FormLabel>
                      <Link href="/sifremi-unuttum" className="text-sm font-medium text-primary hover:underline">Şifremi unuttum</Link>
                    </div>
                    <FormControl>
                       <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input type="password" placeholder="••••••••" className="pl-10 h-12 rounded-xl" {...field} />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <Button type="submit" className="w-full h-12 rounded-xl text-lg font-bold" disabled={loginMutation.isPending}>
                  {loginMutation.isPending ? "Giriş yapılıyor..." : "Giriş Yap"} <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </form>
            </Form>
          ) : (
             <Form {...registerForm}>
              <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="space-y-5">
                <FormField control={registerForm.control} name="name" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ad Soyad</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input placeholder="Ahmet Yılmaz" className="pl-10 h-12 rounded-xl" {...field} />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={registerForm.control} name="email" render={({ field }) => (
                  <FormItem>
                    <FormLabel>E-posta</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input placeholder="ornek@email.com" className="pl-10 h-12 rounded-xl" {...field} />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={registerForm.control} name="password" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Şifre</FormLabel>
                    <FormControl>
                       <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input type="password" placeholder="En az 6 karakter" className="pl-10 h-12 rounded-xl" {...field} />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <Button type="submit" className="w-full h-12 rounded-xl text-lg font-bold" disabled={registerMutation.isPending}>
                  {registerMutation.isPending ? "Hesap oluşturuluyor..." : "Kayıt Ol"} <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </form>
            </Form>
          )}

          <div className="mt-8 text-center text-sm text-muted-foreground">
            {isLogin ? (
              <p>Hesabınız yok mu? <Link href="/kayit" className="font-bold text-primary hover:underline">Hemen kayıt olun</Link></p>
            ) : (
              <p>Zaten hesabınız var mı? <Link href="/giris" className="font-bold text-primary hover:underline">Giriş yapın</Link></p>
            )}
          </div>
        </div>
      </div>

      {/* Right Image Side */}
      <div className="hidden lg:flex w-1/2 bg-accent relative overflow-hidden">
         <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1527866959252-deab85ef7d1b?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-30 mix-blend-overlay"></div>
         <div className="absolute inset-0 bg-gradient-to-t from-accent via-accent/80 to-transparent"></div>
         
         <div className="relative z-10 p-16 flex flex-col justify-end h-full text-white">
            <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center font-bold text-4xl mb-8">G</div>
            <h2 className="text-4xl font-bold font-display mb-4">Gurbetteki eviniz.</h2>
            <p className="text-xl text-white/80 max-w-lg">
              Almanya'daki Türk toplumu için özel olarak tasarlanmış, güvenilir ve modern dijital platform. İlan verin, işletme ekleyin, rehberleri okuyun.
            </p>
         </div>
      </div>
    </div>
  );
}
