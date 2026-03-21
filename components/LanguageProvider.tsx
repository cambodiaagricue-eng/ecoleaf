"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import cnData from "@/messages/cn.json";
import enData from "@/messages/en.json";
import kohData from "@/messages/koh.json";

export type SiteLanguage = "en" | "cn" | "koh";

type MessageDictionary = Record<string, string>;

type LanguageContextValue = {
  language: SiteLanguage;
  setLanguage: (language: SiteLanguage) => void;
  t: (key: string) => string;
};

const LANGUAGE_STORAGE_KEY = "eco-site-language";
const en = enData as MessageDictionary;
const cn = cnData as MessageDictionary;
const koh = kohData as MessageDictionary;
const dictionaries: Record<SiteLanguage, MessageDictionary> = { en, cn, koh };
const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<SiteLanguage>("en");

  useEffect(() => {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (stored === "en" || stored === "cn" || stored === "koh") {
      setLanguage(stored);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    document.documentElement.lang =
      language === "cn" ? "zh-CN" : language === "koh" ? "km" : "en";
  }, [language]);

  const value = useMemo<LanguageContextValue>(() => {
    const dictionary = dictionaries[language];

    return {
      language,
      setLanguage,
      t: (key: string) => dictionary[key] ?? en[key] ?? key,
    };
  }, [language]);

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }

  return context;
}
