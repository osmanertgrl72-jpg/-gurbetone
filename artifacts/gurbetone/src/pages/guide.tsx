import { useGetGuideCategories, getGetGuideCategoriesQueryKey } from "@workspace/api-client-react";
import { useTranslation } from "@/contexts/i18n-context";
import { Link } from "wouter";
import { BookOpen, FileText, ChevronRight, Info } from "lucide-react";

export default function GuidePage() {
  const { t } = useTranslation();
  
  const { data: categories, isLoading } = useGetGuideCategories(
    { query: { queryKey: getGetGuideCategoriesQueryKey() } }
  );

  return (
    <div className="min-h-screen bg-muted/20 pb-20">
      <div className="bg-card border-b">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-bold font-display mb-6">{t("nav.guide")}</h1>
            <p className="text-muted-foreground text-xl leading-relaxed">
              Gümrük kuralları, vize işlemleri, Türkiye'ye araç götürme ve Almanya'daki resmi süreçler hakkında kapsamlı, güncel rehberler.
            </p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 mt-12">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1,2,3,4].map(i => <div key={i} className="h-40 bg-card rounded-2xl animate-pulse" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {categories?.map((cat) => (
              <Link key={cat.id} href={`/rehber/${cat.slug}`} className="group">
                <div className="bg-card border p-6 rounded-2xl hover-elevate transition-all h-full flex items-start gap-6">
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-white transition-colors">
                    <BookOpen className="w-8 h-8 text-primary group-hover:text-white" />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold mb-2 group-hover:text-primary transition-colors">{cat.title}</h2>
                    <p className="text-muted-foreground mb-4 leading-relaxed">{cat.description}</p>
                    <div className="flex items-center justify-between text-sm font-medium text-primary">
                      <span className="flex items-center gap-1.5"><FileText className="w-4 h-4" /> {cat.articleCount || 0} Makale</span>
                      <span className="flex items-center group-hover:translate-x-1 transition-transform">İncele <ChevronRight className="w-4 h-4" /></span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        <div className="mt-16 bg-accent rounded-3xl p-8 md:p-12 text-accent-foreground flex flex-col md:flex-row items-center gap-8 justify-between relative overflow-hidden">
          <div className="absolute right-0 top-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
          <div className="max-w-2xl relative z-10">
            <h3 className="text-3xl font-bold font-display mb-4">Soru Sorun, Anında Cevap Alın</h3>
            <p className="text-accent-foreground/80 text-lg mb-6">
              Rehberde bulamadığınız soruları AI Asistanımıza sorabilirsiniz. Kanunlar, prosedürler ve pratik bilgiler için her zaman yanınızda.
            </p>
            <Link href="/asistan" className="inline-flex items-center gap-2 bg-white text-accent px-6 py-3 rounded-xl font-bold hover:bg-white/90 transition-colors">
              AI Asistan'a Git <ChevronRight className="w-5 h-5" />
            </Link>
          </div>
          <div className="w-32 h-32 bg-white/10 rounded-full flex items-center justify-center shrink-0 relative z-10">
             <Info className="w-16 h-16 text-white" />
          </div>
        </div>
      </div>
    </div>
  );
}
