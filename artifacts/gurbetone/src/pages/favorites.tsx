import React from "react";
import { Link } from "wouter";
import { ChevronLeft, Heart } from "lucide-react";

export default function FavoritesPage() {
  return (
    <div className="flex flex-col w-full min-h-screen bg-muted/20">
      <div className="bg-background pt-4 pb-4 px-6 border-b sticky top-0 z-10 flex items-center gap-3">
        <Link href="/profil" className="p-2 -ml-2 bg-muted rounded-full text-foreground hover:bg-muted/80 transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-xl font-extrabold">Favoriler</h1>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mb-6">
          <Heart className="w-10 h-10 text-muted-foreground" />
        </div>
        <h2 className="text-xl font-extrabold mb-2">Favori Yok</h2>
        <p className="text-muted-foreground text-sm font-medium">
          Henüz hiçbir ilanı favorilerinize eklemediniz.
        </p>
      </div>
    </div>
  );
}