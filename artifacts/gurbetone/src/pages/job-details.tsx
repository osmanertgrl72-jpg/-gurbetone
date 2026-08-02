import { useGetJob, getGetJobQueryKey } from "@workspace/api-client-react";
import { useTranslation } from "@/contexts/i18n-context";
import { useParams, Link } from "wouter";
import { MapPin, Briefcase, Building, DollarSign, Calendar, ChevronLeft, Send, CheckCircle, Share2, BookmarkPlus } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function JobDetailsPage() {
  const { t } = useTranslation();
  const params = useParams();
  const id = Number(params.id);

  const { data: job, isLoading } = useGetJob(
    id,
    { query: { enabled: !!id, queryKey: getGetJobQueryKey(id) } }
  );

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12 animate-pulse space-y-8">
        <div className="h-10 bg-muted rounded w-1/4"></div>
        <div className="h-40 bg-muted rounded-xl"></div>
        <div className="grid grid-cols-3 gap-8">
          <div className="col-span-2 h-96 bg-muted rounded-xl"></div>
          <div className="col-span-1 h-64 bg-muted rounded-xl"></div>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
       <div className="min-h-screen flex items-center justify-center">
        <h1 className="text-2xl font-bold">İş ilanı bulunamadı.</h1>
      </div>
    );
  }

  const jobTypes = {
    fulltime: "Tam Zamanlı",
    parttime: "Yarı Zamanlı",
    freelance: "Serbest / Freelance",
    internship: "Staj"
  };

  return (
    <div className="min-h-screen bg-muted/20 pb-20">
      <div className="bg-card border-b py-8">
        <div className="container mx-auto px-4">
          <Link href="/isler" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary mb-6 transition-colors">
            <ChevronLeft className="w-4 h-4 mr-1" /> İş İlanlarına Dön
          </Link>
          
          <div className="flex flex-col md:flex-row gap-6 md:items-center justify-between">
            <div className="flex items-center gap-5">
              <div className="w-20 h-20 bg-background border shadow-sm rounded-2xl flex items-center justify-center overflow-hidden shrink-0">
                {job.companyLogo ? (
                  <img src={job.companyLogo} alt={job.companyName || ""} className="w-full h-full object-contain p-2" />
                ) : (
                  <Building className="w-8 h-8 text-muted-foreground" />
                )}
              </div>
              <div>
                <h1 className="text-3xl md:text-4xl font-bold font-display mb-2">{job.title}</h1>
                <div className="text-lg text-primary font-medium">{job.companyName}</div>
              </div>
            </div>
            
            <div className="flex gap-3 mt-4 md:mt-0">
               <Button variant="outline" size="icon" className="rounded-full w-12 h-12 bg-background">
                 <BookmarkPlus className="w-5 h-5" />
               </Button>
               <Button variant="outline" size="icon" className="rounded-full w-12 h-12 bg-background">
                 <Share2 className="w-5 h-5" />
               </Button>
               <Button className="rounded-full px-8 h-12 font-bold text-base gap-2">
                 <Send className="w-4 h-4" /> Başvur
               </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="md:col-span-2 space-y-6">
            <div className="bg-card border rounded-2xl p-6 md:p-8 shadow-sm">
              <h2 className="text-xl font-bold font-display mb-6 pb-2 border-b">İş Tanımı</h2>
              <div className="prose max-w-none text-muted-foreground leading-relaxed whitespace-pre-wrap">
                {job.description || "Açıklama bulunmuyor."}
              </div>

              {job.requirements && (
                <>
                  <h2 className="text-xl font-bold font-display mt-8 mb-6 pb-2 border-b">Gereksinimler</h2>
                  <div className="prose max-w-none text-muted-foreground leading-relaxed whitespace-pre-wrap">
                    {job.requirements}
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="md:col-span-1 space-y-6">
            <div className="bg-card border rounded-2xl p-6 shadow-sm sticky top-24">
              <h3 className="font-bold text-lg mb-6 pb-2 border-b">İlan Özeti</h3>
              
              <div className="space-y-5">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground mb-0.5">Konum</div>
                    <div className="font-medium">{job.city}, {job.country}</div>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center shrink-0">
                    <Briefcase className="w-5 h-5 text-secondary" />
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground mb-0.5">Çalışma Tipi</div>
                    <div className="font-medium">{jobTypes[job.type as keyof typeof jobTypes] || job.type}</div>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center shrink-0">
                    <DollarSign className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground mb-0.5">Maaş</div>
                    <div className="font-medium">{job.salary || "Belirtilmemiş"}</div>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center shrink-0">
                    <Calendar className="w-5 h-5 text-foreground" />
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground mb-0.5">İlan Tarihi</div>
                    <div className="font-medium">{new Date(job.createdAt).toLocaleDateString('tr-TR')}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}
