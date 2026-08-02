import React from "react";
import { Link, useParams } from "wouter";
import { useGetJob } from "@workspace/api-client-react";
import { 
  ChevronLeft, MapPin, Building2, Clock, Euro, Share2, Heart, CheckCircle2
} from "lucide-react";

export default function JobDetailsPage() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);
  const { data: job, isLoading } = useGetJob(id);

  if (isLoading) {
    return (
      <div className="flex flex-col w-full min-h-screen bg-background animate-pulse p-6 pt-20">
        <div className="w-16 h-16 bg-muted rounded-2xl mb-4"></div>
        <div className="h-8 bg-muted w-3/4 rounded-lg mb-2"></div>
        <div className="h-4 bg-muted w-1/2 rounded-md mb-8"></div>
        <div className="flex gap-2 mb-8">
          <div className="h-8 bg-muted w-24 rounded-lg"></div>
          <div className="h-8 bg-muted w-24 rounded-lg"></div>
        </div>
        <div className="h-40 bg-muted w-full rounded-2xl mb-6"></div>
      </div>
    );
  }

  if (!job) return <div className="p-6 text-center">Bulunamadı</div>;

  return (
    <div className="flex flex-col w-full min-h-screen bg-background pb-24 relative">
      {/* Top Bar */}
      <div className="sticky top-0 w-full z-10 flex justify-between items-center p-4 bg-background/90 backdrop-blur-md border-b">
        <Link href="/isler" className="w-10 h-10 bg-muted rounded-full flex items-center justify-center text-foreground hover:bg-muted/80 transition-colors">
          <ChevronLeft className="w-6 h-6 -ml-0.5" />
        </Link>
        <div className="flex gap-2">
          <button className="w-10 h-10 bg-muted rounded-full flex items-center justify-center text-foreground hover:bg-muted/80 transition-colors">
            <Share2 className="w-5 h-5" />
          </button>
          <button className="w-10 h-10 bg-muted rounded-full flex items-center justify-center text-foreground hover:bg-muted/80 transition-colors">
            <Heart className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="px-6 pt-6">
        {/* Header */}
        <div className="flex items-start gap-4 mb-6">
          <div className="w-20 h-20 bg-muted rounded-2xl p-2 flex items-center justify-center shrink-0 shadow-sm border border-muted-foreground/10">
            {job.companyLogo ? (
              <img src={job.companyLogo} alt={job.companyName || ''} className="w-full h-full object-contain" />
            ) : (
              <Building2 className="w-8 h-8 text-muted-foreground" />
            )}
          </div>
          <div>
            <h1 className="text-xl font-extrabold leading-tight mb-1">{job.title}</h1>
            <p className="text-sm font-bold text-primary">{job.companyName}</p>
            <p className="text-xs text-muted-foreground mt-1 font-medium">
              {new Date(job.createdAt).toLocaleDateString('tr-TR')} tarihinde yayınlandı
            </p>
          </div>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-8">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-muted rounded-xl text-xs font-bold text-foreground">
            <MapPin className="w-4 h-4 text-muted-foreground" />
            {job.city}, {job.country}
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-green-100 text-green-700 rounded-xl text-xs font-bold">
            <Clock className="w-4 h-4" />
            {job.type}
          </div>
          {job.salary && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-secondary/20 text-secondary-foreground rounded-xl text-xs font-bold">
              <Euro className="w-4 h-4" />
              {job.salary}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="space-y-8">
          <section>
            <h2 className="text-lg font-extrabold mb-3">İş Tanımı</h2>
            <div className="text-sm text-foreground/80 leading-relaxed font-medium space-y-3 whitespace-pre-wrap">
              {job.description || "Bu ilan için henüz bir açıklama girilmemiş."}
            </div>
          </section>

          {job.requirements && (
            <section>
              <h2 className="text-lg font-extrabold mb-3">Aranan Nitelikler</h2>
              <div className="text-sm text-foreground/80 leading-relaxed font-medium space-y-3 whitespace-pre-wrap bg-muted/30 p-4 rounded-2xl border">
                {job.requirements}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Fixed Bottom Action */}
      <div className="fixed bottom-0 w-full max-w-[480px] p-4 bg-background border-t pb-safe">
        <button className="w-full bg-primary text-primary-foreground font-bold text-base h-14 rounded-2xl shadow-lg shadow-primary/30 flex items-center justify-center gap-2 active:scale-[0.98] transition-transform">
          <CheckCircle2 className="w-5 h-5" />
          Hemen Başvur
        </button>
      </div>
    </div>
  );
}