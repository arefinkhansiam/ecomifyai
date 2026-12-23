import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";

export type AppLanguage = "en" | "bn";

const STORAGE_KEY = "easibie_lang";
const EVENT_NAME = "easibie:lang-change";

const TRANSLATIONS: Record<AppLanguage, Record<string, string>> = {
  en: {
    "nav.core": "Core",
    "nav.storefront": "Storefront",
    "nav.insights": "Insights",
    "nav.account": "Account",
    "nav.overview": "Overview",
    "nav.products": "Products",
    "nav.new_tryon": "New Try-On",
    "nav.upsell": "Upsell",
    "nav.commerce_sizing": "Commerce & Sizing",
    "nav.embed_share": "Embed & Share",
    "nav.store_integration": "Store Integration",
    "nav.analytics": "Analytics",
    "nav.reviews": "Reviews",
    "nav.billing": "Billing",
    "nav.settings": "Settings",
    "topbar.dashboard": "Dashboard",
    "topbar.new_tryon": "New Try-On",
    "topbar.upgrade": "Upgrade plan",
    "topbar.help": "Help & Documentation",
    "topbar.sign_out": "Sign out",
    "lang.label": "Language",
    "lang.en": "English",
    "lang.bn": "বাংলা",
    "help.smart_size": "Smart Size recommends the best size using height, weight, and your merchant size chart.",
    "help.size_guard": "Size Guard warns shoppers before checkout if a selected size looks too tight or loose.",
    "help.whatsapp": "WhatsApp Checkout lets shoppers send their cart and selected sizes directly to your WhatsApp.",
    "help.feature_visibility": "Toggle sections on or off per product. Disabled sections are completely hidden on the customer page.",
  },
  bn: {
    "nav.core": "মূল মেনু",
    "nav.storefront": "স্টোরফ্রন্ট",
    "nav.insights": "বিশ্লেষণ",
    "nav.account": "অ্যাকাউন্ট",
    "nav.overview": "ওভারভিউ",
    "nav.products": "প্রোডাক্ট",
    "nav.new_tryon": "নতুন ট্রাই-অন",
    "nav.upsell": "আপসেল",
    "nav.commerce_sizing": "কমার্স ও সাইজিং",
    "nav.embed_share": "এম্বেড ও শেয়ার",
    "nav.store_integration": "স্টোর ইন্টিগ্রেশন",
    "nav.analytics": "অ্যানালিটিক্স",
    "nav.reviews": "রিভিউ",
    "nav.billing": "বিলিং",
    "nav.settings": "সেটিংস",
    "topbar.dashboard": "ড্যাশবোর্ড",
    "topbar.new_tryon": "নতুন ট্রাই-অন",
    "topbar.upgrade": "প্ল্যান আপগ্রেড",
    "topbar.help": "সহায়তা ও নির্দেশিকা",
    "topbar.sign_out": "সাইন আউট",
    "lang.label": "ভাষা",
    "lang.en": "English",
    "lang.bn": "বাংলা",
    "help.smart_size": "Smart Size ক্রেতার উচ্চতা, ওজন এবং আপনার সাইজ চার্ট অনুযায়ী সঠিক সাইজ সাজেস্ট করে।",
    "help.size_guard": "Size Guard কেনার আগেই ক্রেতাকে সাইজ টাইট বা ঢিলেঢালা হওয়ার সম্ভাবনা জানাবে।",
    "help.whatsapp": "WhatsApp Checkout-এর মাধ্যমে ক্রেতা কার্ট ও পছন্দের সাইজ সরাসরি আপনার WhatsApp-এ পাঠাতে পারবেন।",
    "help.feature_visibility": "প্রতিটি প্রোডাক্টের জন্য আলাদা সেকশন চালু বা বন্ধ করুন। বন্ধ সেকশন ক্রেতার পেজে দেখাবে না।",
  },
};

function readStoredLanguage(): AppLanguage {
  if (typeof window === "undefined") return "en";
  try {
    const val = window.localStorage.getItem(STORAGE_KEY);
    return val === "bn" ? "bn" : "en";
  } catch {
    return "en";
  }
}

function writeStoredLanguage(lang: AppLanguage) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, lang);
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: lang }));
  } catch {
    // ignore storage errors
  }
}

interface LanguageContextValue {
  lang: AppLanguage;
  setLang: (next: AppLanguage) => void;
  t: (key: string, fallback?: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<AppLanguage>(() => readStoredLanguage());

  useEffect(() => {
    const onSync = (e: Event) => {
      const custom = e as CustomEvent<AppLanguage>;
      if (custom.detail === "en" || custom.detail === "bn") {
        setLangState(custom.detail);
      }
    };
    window.addEventListener(EVENT_NAME, onSync);
    return () => window.removeEventListener(EVENT_NAME, onSync);
  }, []);

  const setLang = (next: AppLanguage) => {
    setLangState(next);
    writeStoredLanguage(next);
  };

  const t = (key: string, fallback?: string) => {
    return TRANSLATIONS[lang][key] ?? TRANSLATIONS.en[key] ?? fallback ?? key;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  const [localLang, setLocalLang] = useState<AppLanguage>(() => readStoredLanguage());

  useEffect(() => {
    if (ctx) return;
    const onSync = (e: Event) => {
      const custom = e as CustomEvent<AppLanguage>;
      if (custom.detail === "en" || custom.detail === "bn") {
        setLocalLang(custom.detail);
      }
    };
    window.addEventListener(EVENT_NAME, onSync);
    return () => window.removeEventListener(EVENT_NAME, onSync);
  }, [ctx]);

  if (ctx) return ctx;

  return {
    lang: localLang,
    setLang: (next: AppLanguage) => {
      setLocalLang(next);
      writeStoredLanguage(next);
    },
    t: (key: string, fallback?: string) =>
      TRANSLATIONS[localLang][key] ?? TRANSLATIONS.en[key] ?? fallback ?? key,
  };
}
