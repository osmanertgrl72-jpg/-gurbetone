import React from "react";
import { Link } from "wouter";
import { ChevronLeft, Construction } from "lucide-react";

export default function AssistantPage() {
  return (
    <div className="flex flex-col w-full min-h-screen bg-muted/20">
      <div className="bg-background pt-4 pb-4 px-6 border-b sticky top-0 z-10 flex items-center gap-3">
        <Link href="/" className="p-2 -ml-2 bg-muted rounded-full text-foreground hover:bg-muted/80 transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-xl font-extrabold">AI Asistan</h1>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6">
          <Construction className="w-10 h-10 text-primary" />
        </div>
        <h2 className="text-2xl font-extrabold mb-2">Çok Yakında</h2>
        <p className="text-muted-foreground text-sm font-medium">
          Almanya'daki tüm sorularınıza yanıt verecek olan yapay zeka asistanımız henüz geliştirme aşamasında.
        </p>
      </div>
    </div>
  );
}