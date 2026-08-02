import React from "react";
import { Link } from "wouter";
import { useTranslation } from "@/contexts/i18n-context";

export default function GuidePage() {
  const { t } = useTranslation();
  
  const categories = [
    { id: 'vize', title: 'Vize & Oturum', icon: '🛂', count: 12 },
    { id: 'ev', title: 'Ev Bulma Rehberi', icon: '🏠', count: 8 },
    { id: 'saglik', title: 'Sağlık Sistemi', icon: '🏥', count: 15 },
    { id: 'egitim', title: 'Eğitim & Okul', icon: '📚', count: 10 },
    { id: 'finans', title: 'Banka & Vergi', icon: '💶', count: 7 },
    { id: 'ehliyet', title: 'Ehliyet & Araç', icon: '🚗', count: 6 },
  ];

  return (
    <div className="flex flex-col w-full min-h-screen bg-muted/20">
      <div className="bg-primary text-primary-foreground pt-12 pb-20 px-6 rounded-b-[40px] shadow-lg">
        <h1 className="text-3xl font-extrabold mb-2">Almanya<br/>Rehberi</h1>
        <p className="text-primary-foreground/80 text-sm font-medium">Bürokrasiden eğitime her konuda bilmeniz gerekenler.</p>
      </div>

      <div className="px-6 -mt-10 pb-8 space-y-4">
        {categories.map(cat => (
          <Link key={cat.id} href={`/rehber/${cat.id}/1`} className="flex items-center p-4 bg-background border rounded-2xl shadow-sm hover:shadow-md transition-shadow group">
            <div className="w-14 h-14 bg-muted/50 rounded-xl flex items-center justify-center text-2xl shrink-0 group-hover:bg-primary/10 transition-colors">
              {cat.icon}
            </div>
            <div className="flex-1 px-4">
              <h3 className="font-bold text-base text-foreground group-hover:text-primary transition-colors">{cat.title}</h3>
              <p className="text-xs text-muted-foreground font-medium">{cat.count} Makale</p>
            </div>
            <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}