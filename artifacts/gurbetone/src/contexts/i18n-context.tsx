import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { useAuth } from "./auth-context";

type Language = "tr" | "de";

interface Translations {
  [key: string]: {
    [key in Language]: string;
  };
}

const translations: Translations = {
  // Navigation
  "nav.home": { tr: "Ana Sayfa", de: "Startseite" },
  "nav.businesses": { tr: "İşletmeler", de: "Unternehmen" },
  "nav.jobs": { tr: "İş İlanları", de: "Stellenangebote" },
  "nav.realestate": { tr: "Emlak", de: "Immobilien" },
  "nav.vehicles": { tr: "Araçlar", de: "Fahrzeuge" },
  "nav.marketplace": { tr: "İkinci El", de: "Marktplatz" },
  "nav.kids": { tr: "GurbetKids", de: "GurbetKids" },
  "nav.guide": { tr: "Rehber", de: "Ratgeber" },
  "nav.assistant": { tr: "AI Asistan", de: "KI-Assistent" },
  
  // Actions
  "action.login": { tr: "Giriş Yap", de: "Anmelden" },
  "action.register": { tr: "Kayıt Ol", de: "Registrieren" },
  "action.logout": { tr: "Çıkış Yap", de: "Abmelden" },
  "action.profile": { tr: "Profilim", de: "Mein Profil" },
  "action.settings": { tr: "Ayarlar", de: "Einstellungen" },
  "action.search": { tr: "Ara", de: "Suchen" },
  
  // Home
  "home.hero.title": { tr: "Almanya'daki Dijital Köy Meydanınız", de: "Dein digitaler Dorfplatz in Deutschland" },
  "home.hero.subtitle": { tr: "İş bul, ev kirala, işletmeleri keşfet ve çok daha fazlasını yap.", de: "Finde Jobs, miete Wohnungen, entdecke Unternehmen und vieles mehr." },
  "home.search.placeholder": { tr: "Ne arıyorsunuz?", de: "Was suchst du?" },
};

interface I18nContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export function I18nProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem("gurbetone-lang");
    return (saved as Language) || "tr";
  });

  useEffect(() => {
    if (user?.language) {
      setLanguage(user.language as Language);
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem("gurbetone-lang", language);
  }, [language]);

  const t = (key: string): string => {
    if (!translations[key]) return key;
    return translations[key][language] || translations[key]["tr"];
  };

  return (
    <I18nContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export const useTranslation = () => {
  const context = useContext(I18nContext);
  if (context === undefined) {
    throw new Error("useTranslation must be used within an I18nProvider");
  }
  return context;
};
