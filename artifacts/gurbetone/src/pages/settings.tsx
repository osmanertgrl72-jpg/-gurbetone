import { useUpdateUser } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/auth-context";
import { useTheme } from "@/components/theme-provider";
import { useLocation } from "wouter";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Settings, User, Moon, Sun, Monitor, Globe } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const settingsSchema = z.object({
  name: z.string().min(2, "İsim gerekli"),
  phone: z.string().optional(),
  country: z.string().optional(),
  city: z.string().optional(),
  language: z.enum(["tr", "de"])
});

export default function SettingsPage() {
  const { user, setUser } = useAuth();
  const { theme, setTheme } = useTheme();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  if (!user) {
    setLocation("/giris");
    return null;
  }

  const updateMutation = useUpdateUser();

  const form = useForm<z.infer<typeof settingsSchema>>({
    resolver: zodResolver(settingsSchema),
    defaultValues: { 
      name: user.name,
      phone: user.phone || "",
      country: user.country || "",
      city: user.city || "",
      language: user.language as "tr"|"de"
    }
  });

  const onSubmit = (data: z.infer<typeof settingsSchema>) => {
    updateMutation.mutate(
      { id: user.id, data },
      {
        onSuccess: (updatedUser) => {
          setUser(updatedUser);
          toast({ title: "Başarılı", description: "Ayarlarınız güncellendi." });
        },
        onError: () => {
          toast({ variant: "destructive", title: "Hata", description: "Güncelleme başarısız." });
        }
      }
    );
  };

  return (
    <div className="min-h-screen bg-muted/20 pb-20">
      <div className="bg-card border-b">
        <div className="container mx-auto px-4 py-12">
          <h1 className="text-4xl font-bold font-display flex items-center gap-3">
            <Settings className="w-8 h-8 text-primary" /> Ayarlar
          </h1>
        </div>
      </div>

      <div className="container mx-auto px-4 mt-8 max-w-4xl grid grid-cols-1 md:grid-cols-3 gap-8">
        
        <div className="md:col-span-2 space-y-8">
          <div className="bg-card border rounded-2xl p-6 md:p-8 shadow-sm">
            <h2 className="text-xl font-bold font-display mb-6 pb-2 border-b">Profil Bilgileri</h2>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ad Soyad</FormLabel>
                    <FormControl><Input {...field} className="h-12 rounded-xl" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <div className="grid grid-cols-2 gap-6">
                   <FormField control={form.control} name="country" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Ülke</FormLabel>
                      <FormControl><Input {...field} className="h-12 rounded-xl" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                   <FormField control={form.control} name="city" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Şehir</FormLabel>
                      <FormControl><Input {...field} className="h-12 rounded-xl" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>
                <FormField control={form.control} name="phone" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Telefon</FormLabel>
                    <FormControl><Input {...field} className="h-12 rounded-xl" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="language" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Platform Dili</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-12 rounded-xl">
                          <SelectValue placeholder="Dil seçin" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="tr">Türkçe</SelectItem>
                        <SelectItem value="de">Almanca</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />

                <Button type="submit" className="h-12 rounded-xl font-bold w-full md:w-auto px-8" disabled={updateMutation.isPending}>
                  {updateMutation.isPending ? "Kaydediliyor..." : "Değişiklikleri Kaydet"}
                </Button>
              </form>
            </Form>
          </div>
        </div>

        <div className="md:col-span-1 space-y-6">
          <div className="bg-card border rounded-2xl p-6 shadow-sm">
             <h3 className="font-bold text-lg mb-4 pb-2 border-b">Görünüm</h3>
             <div className="space-y-3">
               <button onClick={() => setTheme('light')} className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${theme === 'light' ? 'bg-primary/5 border-primary text-primary' : 'hover:bg-muted'}`}>
                 <div className="flex items-center gap-3 font-medium"><Sun className="w-5 h-5" /> Açık Tema</div>
               </button>
               <button onClick={() => setTheme('dark')} className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${theme === 'dark' ? 'bg-primary/5 border-primary text-primary' : 'hover:bg-muted'}`}>
                 <div className="flex items-center gap-3 font-medium"><Moon className="w-5 h-5" /> Koyu Tema</div>
               </button>
               <button onClick={() => setTheme('system')} className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${theme === 'system' ? 'bg-primary/5 border-primary text-primary' : 'hover:bg-muted'}`}>
                 <div className="flex items-center gap-3 font-medium"><Monitor className="w-5 h-5" /> Sistem Teması</div>
               </button>
             </div>
          </div>
        </div>

      </div>
    </div>
  );
}
