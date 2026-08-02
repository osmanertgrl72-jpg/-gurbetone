import { useGetKidsResources, getGetKidsResourcesQueryKey } from "@workspace/api-client-react";
import { useTranslation } from "@/contexts/i18n-context";
import { Link } from "wouter";
import { Baby, Book, Palette, HeartPulse, Sparkles, Languages } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function KidsPage() {
  const { t } = useTranslation();
  
  const { data: resources, isLoading } = useGetKidsResources(
    {},
    { query: { queryKey: getGetKidsResourcesQueryKey({}) } }
  );

  return (
    <div className="min-h-screen bg-[#F0F9FF] pb-20">
      <div className="bg-[#E0F2FE] border-b border-blue-200 overflow-hidden relative">
        {/* Playful background blobs */}
        <div className="absolute top-0 right-10 w-64 h-64 bg-yellow-300 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob"></div>
        <div className="absolute top-0 left-20 w-64 h-64 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob animation-delay-2000"></div>
        
        <div className="container mx-auto px-4 py-16 relative z-10 text-center">
          <div className="inline-flex items-center justify-center p-4 bg-white rounded-full shadow-lg mb-6">
            <Baby className="w-12 h-12 text-[#0EA5E9]" />
          </div>
          <h1 className="text-5xl font-extrabold font-display mb-4 text-[#0369A1] tracking-tight">
            Gurbet<span className="text-[#F59E0B]">Kids</span>
          </h1>
          <p className="text-[#0284C7] max-w-2xl mx-auto text-xl font-medium">
            Çocuklarımızın anadilini, kültürünü koruması ve Almanya'da başarıyla büyümesi için özel içerikler.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 mt-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          {[
            { icon: Languages, label: "Çift Dilli Eğitim", color: "bg-blue-100 text-blue-600 border-blue-200" },
            { icon: Book, label: "Türkçe Masallar", color: "bg-pink-100 text-pink-600 border-pink-200" },
            { icon: Palette, label: "Etkinlikler", color: "bg-yellow-100 text-yellow-600 border-yellow-200" },
            { icon: HeartPulse, label: "Sağlık & Gelişim", color: "bg-green-100 text-green-600 border-green-200" }
          ].map((cat) => {
            const Icon = cat.icon;
            return (
              <div key={cat.label} className={`p-6 rounded-3xl border-2 flex flex-col items-center text-center gap-3 hover:scale-105 transition-transform cursor-pointer shadow-sm ${cat.color}`}>
                <Icon className="w-10 h-10" />
                <span className="font-bold text-lg">{cat.label}</span>
              </div>
            )
          })}
        </div>

        <h2 className="text-3xl font-extrabold text-[#0369A1] mb-8 font-display flex items-center gap-2">
          <Sparkles className="text-yellow-500 w-8 h-8" /> 
          Yeni Eklenenler
        </h2>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1,2,3].map(i => <div key={i} className="h-64 bg-white/50 rounded-3xl animate-pulse" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {resources?.map((res) => (
              <div key={res.id} className="bg-white rounded-3xl border-2 border-transparent hover:border-blue-200 shadow-sm hover:shadow-xl transition-all overflow-hidden flex flex-col">
                <div className="h-48 bg-blue-50 relative">
                  {res.imageUrl ? (
                    <img src={res.imageUrl} alt={res.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Baby className="w-16 h-16 text-blue-200" />
                    </div>
                  )}
                  <div className="absolute top-4 left-4 flex gap-2">
                    <span className="bg-white px-3 py-1 rounded-full text-xs font-bold text-blue-600 shadow-sm">
                      {res.ageGroup}
                    </span>
                    <span className="bg-white px-3 py-1 rounded-full text-xs font-bold text-pink-600 shadow-sm">
                      {res.language.toUpperCase()}
                    </span>
                  </div>
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <div className="text-sm font-bold text-orange-500 mb-2 uppercase tracking-wide">{res.category}</div>
                  <h3 className="text-xl font-bold text-slate-800 mb-3">{res.title}</h3>
                  <p className="text-slate-600 text-sm mb-6 line-clamp-2 flex-1">{res.description}</p>
                  
                  <Button className="w-full rounded-2xl bg-blue-500 hover:bg-blue-600 text-white shadow-md font-bold h-12">
                    İncele
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
