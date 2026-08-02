import React, { useState } from "react";
import { Link } from "wouter";
import { useGetJobs } from "@workspace/api-client-react";
import { 
  Search, Filter, MapPin, Briefcase, ChevronLeft, Building2, Clock, Euro
} from "lucide-react";

export default function JobsPage() {
  const [search, setSearch] = useState("");
  const { data: jobs, isLoading } = useGetJobs();

  return (
    <div className="flex flex-col w-full min-h-screen bg-muted/20">
      {/* Header */}
      <div className="bg-background pt-4 pb-4 px-6 border-b sticky top-0 z-10">
        <div className="flex items-center gap-3 mb-4">
          <Link href="/" className="p-2 -ml-2 bg-muted rounded-full text-foreground hover:bg-muted/80 transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-xl font-extrabold">İş İlanları</h1>
        </div>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
              <Search className="w-4 h-4 text-muted-foreground" />
            </div>
            <input 
              type="text" 
              placeholder="Pozisyon, şirket..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-muted/50 text-foreground h-11 pl-10 pr-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm font-medium"
            />
          </div>
          <button className="w-11 h-11 bg-primary text-primary-foreground rounded-xl flex items-center justify-center shrink-0 shadow-sm">
            <Filter className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Filters (Horizontal) */}
      <div className="px-6 py-4 flex gap-2 overflow-x-auto scrollbar-hide -mx-6 px-6">
        {['Tümü', 'Tam Zamanlı', 'Yarı Zamanlı', 'Freelance', 'Staj'].map((cat, i) => (
          <button key={cat} className={`px-4 py-1.5 rounded-full text-xs font-bold shrink-0 transition-colors ${i === 0 ? 'bg-foreground text-background shadow-sm' : 'bg-background border text-muted-foreground hover:bg-muted'}`}>
            {cat}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="px-6 pb-8 space-y-4">
        {isLoading ? (
          [1,2,3,4].map(i => (
            <div key={i} className="flex flex-col gap-3 p-5 bg-background border rounded-2xl">
              <div className="flex gap-4">
                <div className="w-12 h-12 bg-muted animate-pulse rounded-xl"></div>
                <div className="flex-1 space-y-2 pt-1">
                  <div className="w-3/4 h-4 bg-muted animate-pulse rounded-md"></div>
                  <div className="w-1/2 h-3 bg-muted animate-pulse rounded-md"></div>
                </div>
              </div>
              <div className="w-full h-8 bg-muted animate-pulse rounded-lg mt-2"></div>
            </div>
          ))
        ) : jobs && jobs.length > 0 ? (
          jobs.map(job => (
            <Link key={job.id} href={`/isler/${job.id}`} className="block p-5 bg-background border rounded-2xl shadow-sm hover:shadow-md transition-shadow group">
              <div className="flex gap-4 mb-4">
                <div className="w-14 h-14 bg-muted/50 rounded-xl overflow-hidden shrink-0 flex items-center justify-center">
                  {job.companyLogo ? (
                    <img src={job.companyLogo} alt={job.companyName || ''} className="w-full h-full object-contain p-2" />
                  ) : (
                    <Building2 className="w-6 h-6 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-base line-clamp-1 group-hover:text-primary transition-colors pr-2">{job.title}</h3>
                  <p className="text-sm font-medium text-foreground/80 mt-0.5 line-clamp-1">{job.companyName}</p>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-2 mb-4">
                <span className="flex items-center gap-1 text-[11px] font-bold bg-muted px-2.5 py-1 rounded-md text-foreground/80">
                  <MapPin className="w-3 h-3" /> {job.city}
                </span>
                <span className="flex items-center gap-1 text-[11px] font-bold bg-green-100 text-green-700 px-2.5 py-1 rounded-md">
                  <Clock className="w-3 h-3" /> {job.type}
                </span>
                {job.salary && (
                  <span className="flex items-center gap-1 text-[11px] font-bold bg-secondary/20 text-secondary-foreground px-2.5 py-1 rounded-md">
                    <Euro className="w-3 h-3" /> {job.salary}
                  </span>
                )}
              </div>
              <div className="text-xs text-muted-foreground font-medium">
                {new Date(job.createdAt).toLocaleDateString('tr-TR')} tarihinde yayınlandı
              </div>
            </Link>
          ))
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Briefcase className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="font-bold text-lg mb-1">İş İlanı Bulunamadı</h3>
            <p className="text-sm text-muted-foreground">Arama kriterlerinize uygun sonuç yok.</p>
          </div>
        )}
      </div>
    </div>
  );
}