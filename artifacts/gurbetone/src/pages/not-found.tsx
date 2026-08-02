import React from "react";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-6 text-center">
      <h1 className="text-6xl font-extrabold text-primary mb-4">404</h1>
      <h2 className="text-2xl font-bold mb-2">Sayfa Bulunamadı</h2>
      <p className="text-muted-foreground font-medium mb-8">Aradığınız sayfa taşınmış veya silinmiş olabilir.</p>
    </div>
  );
}