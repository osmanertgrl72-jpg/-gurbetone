import { useGetJobs, getGetJobsQueryKey, Job } from "@workspace/api-client-react";
import { useTranslation } from "@/contexts/i18n-context";
import { useState } from "react";
import { Link } from "wouter";
import { Search, MapPin, Briefcase, Clock, Building, DollarSign, ChevronRight, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function JobsPage() {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");
  const [type, setType] = useState<string>("");

  const { data: jobs, isLoading } = useGetJobs(
    { search, city, type: type || undefined },
    { query: { queryKey: getGetJobsQueryKey({ search, city, type: type || undefined }) } }
  );

  const jobTypes = [
    { value: "", label: "Tümü" },
    { value: "fulltime", label: "Tam Zamanlı" },
    { value: "parttime", label: "Yarı Zamanlı" },
    { value: "freelance", label: "Serbest/Freelance" },
    { value: "internship", label: "Staj" },
  ];

  return (
    <div className="min-h-screen bg-muted/20 pb-20">
      <div className="bg-card border-b">
        <div className="container mx-auto px-4 py-12">
          <h1 className="text-4xl font-bold font-display mb-4">{t("nav.jobs")}</h1>
          <p className="text-muted-foreground max-w-2xl text-lg">
            Almanya genelinde Türk ve Alman firmalarındaki kariyer fırsatlarını bulun.
          </p>

          <div className="mt-8 flex flex-col lg:flex-row gap-4">
            <div className="flex flex-col sm:flex-row gap-3 flex-1">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input 
                  type="text"
                  placeholder="Pozisyon, yetenek veya şirket..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full h-12 pl-10 pr-4 rounded-xl border bg-background focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                />
              </div>
              <div className="relative flex-1 sm:max-w-[240px]">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input 
                  type="text"
                  placeholder="Şehir"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full h-12 pl-10 pr-4 rounded-xl border bg-background focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                />
              </div>
            </div>
            
            <div className="flex gap-2 overflow-x-auto pb-2 lg:pb-0 scrollbar-none items-center">
              {jobTypes.map(jt => (
                <Button 
                  key={jt.value}
                  variant={type === jt.value ? "default" : "outline"} 
                  onClick={() => setType(jt.value)}
                  className="rounded-xl shrink-0 h-12 bg-background"
                >
                  {jt.label}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 mt-8">
         <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold">
            {isLoading ? "İlanlar Yükleniyor..." : `${jobs?.length || 0} İş İlanı`}
          </h2>
          <Button variant="outline" size="sm" className="flex items-center gap-2">
            <Filter className="w-4 h-4" /> Filtrele
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1,2,3,4].map(i => <div key={i} className="h-[120px] bg-card border rounded-2xl animate-pulse" />)}
          </div>
        ) : jobs?.length === 0 ? (
           <div className="text-center py-20 bg-card border rounded-2xl">
            <Briefcase className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">İlan Bulunamadı</h3>
            <p className="text-muted-foreground">Farklı arama kriterleri deneyin.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {jobs?.map((job) => (
              <Link key={job.id} href={`/isler/${job.id}`} className="block group">
                <div className="bg-card border rounded-2xl p-5 hover-elevate transition-all flex flex-col md:flex-row gap-6 items-start md:items-center">
                  
                  <div className="flex-1 flex gap-5 w-full">
                    <div className="w-16 h-16 rounded-xl bg-muted border flex items-center justify-center shrink-0 overflow-hidden bg-white">
                      {job.companyLogo ? (
                        <img src={job.companyLogo} alt={job.companyName || ""} className="w-full h-full object-contain p-1" />
                      ) : (
                        <Building className="w-8 h-8 text-muted-foreground" />
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium text-primary">{job.companyName}</span>
                        {job.featured && (
                          <span className="px-2 py-0.5 rounded bg-secondary/10 text-secondary text-xs font-bold">
                            ÖNE ÇIKAN
                          </span>
                        )}
                      </div>
                      <h3 className="font-bold text-xl mb-3 group-hover:text-primary transition-colors truncate">
                        {job.title}
                      </h3>
                      
                      <div className="flex flex-wrap items-center gap-y-2 gap-x-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-4 h-4" /> {job.city}, {job.country}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Briefcase className="w-4 h-4" /> 
                          {jobTypes.find(t => t.value === job.type)?.label || job.type}
                        </div>
                        {job.salary && (
                          <div className="flex items-center gap-1.5">
                            <DollarSign className="w-4 h-4" /> {job.salary}
                          </div>
                        )}
                        <div className="flex items-center gap-1.5 ml-auto md:ml-0">
                           <Clock className="w-4 h-4" />
                           {new Date(job.createdAt).toLocaleDateString('tr-TR')}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 w-full md:w-auto mt-4 md:mt-0">
                    <Button variant="secondary" className="w-full md:w-auto rounded-xl shadow-none font-medium">
                      İlanı Gör
                    </Button>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
