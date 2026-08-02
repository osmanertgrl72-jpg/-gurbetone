import { useGetGuideArticle, getGetGuideArticleQueryKey } from "@workspace/api-client-react";
import { useTranslation } from "@/contexts/i18n-context";
import { useParams, Link } from "wouter";
import { ChevronLeft, Calendar, Share2, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GuideArticlePage() {
  const { t } = useTranslation();
  const params = useParams();
  const id = Number(params.id);

  const { data: article, isLoading } = useGetGuideArticle(
    id,
    { query: { enabled: !!id, queryKey: getGetGuideArticleQueryKey(id) } }
  );

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12 animate-pulse space-y-8 max-w-4xl">
         <div className="h-8 bg-muted w-1/4 rounded"></div>
         <div className="h-16 bg-muted w-3/4 rounded"></div>
         <div className="h-96 bg-muted w-full rounded-2xl"></div>
      </div>
    );
  }

  if (!article) {
    return (
       <div className="min-h-screen flex items-center justify-center">
        <h1 className="text-2xl font-bold">Makale bulunamadı.</h1>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/10 pb-20">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Link href="/rehber" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary mb-8 transition-colors">
          <ChevronLeft className="w-4 h-4 mr-1" /> Rehbere Dön
        </Link>

        <div className="flex gap-2 mb-4">
          <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
            Rehber
          </span>
          <span className="bg-muted px-3 py-1 rounded-full text-xs font-bold text-muted-foreground uppercase tracking-wider">
            {article.language.toUpperCase()}
          </span>
        </div>

        <h1 className="text-4xl md:text-5xl font-bold font-display mb-6 leading-tight">
          {article.title}
        </h1>

        <div className="flex items-center justify-between py-6 border-y mb-10">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="w-4 h-4" />
            {new Date(article.createdAt).toLocaleDateString('tr-TR', { year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
          <div className="flex gap-2">
             <Button variant="outline" size="sm" className="rounded-full gap-2">
               <Share2 className="w-4 h-4" /> Paylaş
             </Button>
             <Button variant="outline" size="sm" className="rounded-full gap-2 hidden md:flex">
               <Printer className="w-4 h-4" /> Yazdır
             </Button>
          </div>
        </div>

        {article.summary && (
          <div className="bg-primary/5 border border-primary/20 rounded-2xl p-6 md:p-8 mb-10">
            <h3 className="font-bold text-lg mb-2 text-primary">Özet</h3>
            <p className="text-muted-foreground leading-relaxed text-lg">
              {article.summary}
            </p>
          </div>
        )}

        <div className="prose prose-lg max-w-none text-foreground prose-headings:font-display prose-headings:font-bold prose-p:leading-relaxed prose-a:text-primary hover:prose-a:text-primary/80 prose-img:rounded-2xl">
          {article.content}
        </div>

        {article.tags && article.tags.length > 0 && (
          <div className="mt-12 pt-8 border-t flex flex-wrap gap-2">
            {article.tags.map(tag => (
              <span key={tag} className="bg-muted text-muted-foreground px-3 py-1 rounded-full text-sm font-medium">
                #{tag}
              </span>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
