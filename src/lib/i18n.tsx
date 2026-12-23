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
    "nav.storefront_workspace": "Storefront",
    "nav.commerce_sizing": "Commerce & Sizing",
    "nav.embed_share": "Embed & Share",
    "nav.store_integration": "Store Integration",
    "nav.analytics": "Analytics",
    "nav.session_logs": "Session Logs",
    "nav.product_intelligence": "Product Intelligence",
    "nav.store_health": "Store Health",
    "analytics.performance": "Performance",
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
    "common.saving": "Saving…",
    "common.save": "Save",
    "common.cancel": "Cancel",
    "common.delete": "Delete",
    "common.edit": "Edit",
    "common.preview": "Preview",
    "overview.welcome": "Welcome back",
    "overview.subtitle": "Manage your virtual try-on products, sizing, and storefront analytics.",
    "overview.store_health": "Store Health",
    "overview.step1_title": "Upload Product",
    "overview.step1_desc": "Add a photo or transparent PNG for instant AI & 2D Live try-on.",
    "overview.step2_title": "Set Size & Upsells",
    "overview.step2_desc": "Configure Smart Size charts, product links, and Mix & Match.",
    "overview.step3_title": "Share & Embed",
    "overview.step3_desc": "Copy your Try-On link, QR code, or Shopify storefront widget.",
    "overview.total_products": "Total products",
    "overview.ready": "ready",
    "overview.plan_slots": "plan slots",
    "overview.tryon_views": "Try-on views",
    "overview.impressions": "Total storefront impressions",
    "overview.sessions_month": "Sessions this month",
    "overview.ai": "AI",
    "overview.live_2d": "Live 2D",
    "overview.storefront_embeds": "Storefront embeds",
    "overview.active_widgets": "Active widget installations",
    "overview.setup_checklist": "Setup checklist",
    "overview.completed_of": "{done} of {total} completed",
    "overview.check1_title": "Upload your first product",
    "overview.check1_desc": "Add a product image or transparent 2D overlay.",
    "overview.check2_title": "Calibrate & customize widget",
    "overview.check2_desc": "Fine-tune 2D alignment, branding, and try-on modes.",
    "overview.check3_title": "Connect your storefront",
    "overview.check3_desc": "Install via Shopify OAuth or embed script.",
    "overview.check4_title": "Monitor shopper engagement",
    "overview.check4_desc": "Track AI generations and live camera sessions.",
    "overview.quick_actions": "Quick actions",
    "overview.action_store_setup": "Store setup",
    "overview.action_analytics": "Analytics",
    "overview.action_products": "Products",
    "overview.action_plan": "Plan",
    "overview.slots_used": "Product slots used",
    "commerce.title": "Commerce & Sizing",
    "commerce.desc": "Create size charts and assign them to your clothing products.",
    "commerce.tab_products": "Products",
    "commerce.tab_studio": "Edit Size Chart",
    "commerce.tab_saved": "Saved Size Charts",
    "commerce.paste_title": "Paste Size Chart",
    "commerce.paste_desc": "Paste from Excel, Google Sheets, or supplier messages.",
    "commerce.upload_title": "Upload Size Chart Image",
    "commerce.upload_desc": "Upload a JPG, PNG, or WebP chart image to extract sizes.",
    "commerce.saved_title": "Saved Size Charts",
    "commerce.saved_desc": "View, edit, or assign your saved size charts.",
    "commerce.tpl_title": "Ready-Made Templates",
    "commerce.tpl_desc": "Start with T-shirts, Shirts, Hoodies, Jeans, Dresses, and more.",
    "upsell.title": "Upsell Recommendations",
    "upsell.desc": "Choose a product and select which products from your store to recommend with it.",
    "upsell.question": "Which products do you want to recommend with this product?",
    "upsell.main_product": "1. Select Main Product",
    "upsell.show_section": "Show Complete Your Look on Try-On page",
    "upsell.recommended_list": "2. Recommended Products",
    "upsell.none_selected": "No products selected yet. Pick products from your catalog below.",
    "upsell.search_placeholder": "Search your products to add...",
    "upsell.add": "Add",
    "upsell.added": "Added",
    "upsell.save": "Save Recommendations",
    "upsell.saved": "Upsell recommendations saved",
    "upsell.save_error": "Failed to save upsell recommendations",
    "upsell.empty_catalog": "Add products to your catalog to set up recommendations.",
    "upsell.no_other_products": "No other products in your store.",
    "upsell.max_limit": "Up to 10 recommended products per item",
    "settings.personal_title": "Personal Account Information",
    "settings.change_photo": "Change photo",
    "settings.full_name": "Full name",
    "settings.personal_email": "Personal email",
    "settings.change": "Change",
    "settings.phone": "Phone",
    "settings.country": "Country",
    "settings.timezone": "Timezone",
    "settings.select": "Select…",
    "settings.save_personal": "Save personal info",
    "settings.personal_saved": "Personal account information saved",
    "settings.store_title": "Store Information",
    "settings.store_desc": "Your central store identity used across the Try-On page, Share Cards, and default checkout links.",
    "settings.your_store": "Your Store",
    "settings.upload_logo": "Upload store logo",
    "settings.logo_updated": "Store logo updated",
    "settings.store_name": "Store name",
    "settings.store_url": "Store URL",
    "settings.store_dest_url": "Store / Order Destination URL",
    "settings.save_store": "Save store info",
    "settings.store_saved": "Store information saved",
    "reviews.title": "Customer Reviews & Moderation",
    "reviews.desc": "Approve customer reviews, moderate try-on photo attachments, and reply publicly.",
    "reviews.avg_rating": "Average Rating",
    "reviews.distribution": "Rating Distribution",
    "reviews.all_products": "All products",
    "reviews.all_ratings": "All ratings",
    "reviews.empty_title": "No customer reviews yet",
    "reviews.empty_desc": "Reviews submitted by shoppers inside your product try-on experiences will appear here for moderation.",
    "reviews.approve": "Approve",
    "reviews.reject": "Reject",
    "help.smart_size": "Smart Size recommends the best size using height, weight, and your merchant size chart.",
    "help.size_guard": "Size Guard warns shoppers before checkout if a selected size looks too tight or loose.",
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
    "nav.storefront_workspace": "স্টোরফ্রন্ট",
    "nav.commerce_sizing": "কমার্স ও সাইজিং",
    "nav.embed_share": "এম্বেড ও শেয়ার",
    "nav.store_integration": "স্টোর ইন্টিগ্রেশন",
    "nav.analytics": "অ্যানালিটিক্স",
    "nav.session_logs": "সেশন লগ",
    "nav.product_intelligence": "প্রোডাক্ট ইন্টেলিজেন্স",
    "nav.store_health": "স্টোর হেলথ",
    "analytics.performance": "পারফরম্যান্স",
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
    "common.saving": "সংরক্ষণ হচ্ছে…",
    "common.save": "সংরক্ষণ করুন",
    "common.cancel": "বাতিল",
    "common.delete": "মুছুন",
    "common.edit": "সম্পাদনা",
    "common.preview": "প্রিভিউ",
    "overview.welcome": "স্বাগতম",
    "overview.subtitle": "আপনার ভার্চুয়াল ট্রাই-অন প্রোডাক্ট, সাইজিং এবং স্টোরফ্রন্ট অ্যানালিটিক্স পরিচালনা করুন।",
    "overview.store_health": "স্টোর হেলথ",
    "overview.step1_title": "প্রোডাক্ট আপলোড করুন",
    "overview.step1_desc": "তাৎক্ষণিক AI ও 2D লাইভ ট্রাই-অনের জন্য ছবি বা স্বচ্ছ PNG যুক্ত করুন।",
    "overview.step2_title": "সাইজ ও আপসেল সেট করুন",
    "overview.step2_desc": "স্মার্ট সাইজ চার্ট, প্রোডাক্ট লিংক এবং মিক্স ও ম্যাচ সেটআপ করুন।",
    "overview.step3_title": "শেয়ার ও এম্বেড করুন",
    "overview.step3_desc": "আপনার ট্রাই-অন লিংক, QR কোড বা Shopify স্টোরফ্রন্ট উইজেট কপি করুন।",
    "overview.total_products": "মোট প্রোডাক্ট",
    "overview.ready": "প্রস্তুত",
    "overview.plan_slots": "প্ল্যান স্লট",
    "overview.tryon_views": "ট্রাই-অন ভিউ",
    "overview.impressions": "মোট স্টোরফ্রন্ট ইম্প্রেশন",
    "overview.sessions_month": "এই মাসের সেশন",
    "overview.ai": "AI",
    "overview.live_2d": "লাইভ 2D",
    "overview.storefront_embeds": "স্টোরফ্রন্ট এম্বেড",
    "overview.active_widgets": "সক্রিয় উইজেট ইনস্টলেশন",
    "overview.setup_checklist": "সেটআপ চেকলিস্ট",
    "overview.completed_of": "{total}টির মধ্যে {done}টি সম্পন্ন",
    "overview.check1_title": "আপনার প্রথম প্রোডাক্ট আপলোড করুন",
    "overview.check1_desc": "একটি প্রোডাক্টের ছবি বা স্বচ্ছ 2D ওভারলে যুক্ত করুন।",
    "overview.check2_title": "উইজেট ক্যালিব্রেট ও কাস্টমাইজ করুন",
    "overview.check2_desc": "2D অ্যালাইনমেন্ট, ব্র্যান্ডিং এবং ট্রাই-অন মোড ঠিক করুন।",
    "overview.check3_title": "আপনার স্টোরফ্রন্ট যুক্ত করুন",
    "overview.check3_desc": "Shopify OAuth বা এম্বেড স্ক্রিপ্টের মাধ্যমে ইনস্টল করুন।",
    "overview.check4_title": "ক্রেতাদের এনগেজমেন্ট দেখুন",
    "overview.check4_desc": "AI জেনারেশন এবং লাইভ ক্যামেরা সেশন ট্র্যাক করুন।",
    "overview.quick_actions": "দ্রুত কাজ",
    "overview.action_store_setup": "স্টোর সেটআপ",
    "overview.action_analytics": "অ্যানালিটিক্স",
    "overview.action_products": "প্রোডাক্ট",
    "overview.action_plan": "প্ল্যান",
    "overview.slots_used": "ব্যবহৃত প্রোডাক্ট স্লট",
    "commerce.title": "কমার্স ও সাইজিং",
    "commerce.desc": "সাইজ চার্ট তৈরি করুন এবং আপনার পোশাকের প্রোডাক্টে যুক্ত করুন।",
    "commerce.tab_products": "প্রোডাক্ট",
    "commerce.tab_studio": "সাইজ চার্ট সম্পাদনা",
    "commerce.tab_saved": "সংরক্ষিত সাইজ চার্ট",
    "commerce.paste_title": "সাইজ চার্ট পেস্ট করুন",
    "commerce.paste_desc": "Excel, Google Sheets বা সাপ্লায়ারের মেসেজ থেকে পেস্ট করুন।",
    "commerce.upload_title": "সাইজ চার্টের ছবি আপলোড",
    "commerce.upload_desc": "JPG, PNG বা WebP ছবি থেকে সাইজ তথ্য সংগ্রহ করুন।",
    "commerce.saved_title": "সংরক্ষিত সাইজ চার্ট",
    "commerce.saved_desc": "আপনার সংরক্ষিত সাইজ চার্ট দেখুন, সম্পাদনা করুন বা প্রোডাক্টে যুক্ত করুন।",
    "commerce.tpl_title": "রেডিমেড টেমপ্লেট",
    "commerce.tpl_desc": "টি-শার্ট, শার্ট, হুডি, জিন্স, ড্রেস সহ আরও টেমপ্লেট ব্যবহার করুন।",
    "upsell.title": "আপসেল সুপারিশ",
    "upsell.desc": "একটি প্রোডাক্ট নির্বাচন করুন এবং এর সাথে কোন প্রোডাক্টগুলো দেখাতে চান তা বাছাই করুন।",
    "upsell.question": "এই প্রোডাক্টের সাথে কোন প্রোডাক্টগুলো সুপারিশ করতে চান?",
    "upsell.main_product": "১. মূল প্রোডাক্ট নির্বাচন করুন",
    "upsell.show_section": "ট্রাই-অন পেজে Complete Your Look দেখান",
    "upsell.recommended_list": "২. সুপারিশকৃত প্রোডাক্ট",
    "upsell.none_selected": "এখনো কোনো প্রোডাক্ট নির্বাচন করা হয়নি। নিচের তালিকা থেকে প্রোডাক্ট যোগ করুন।",
    "upsell.search_placeholder": "যোগ করার জন্য প্রোডাক্ট খুঁজুন...",
    "upsell.add": "যোগ করুন",
    "upsell.added": "যোগ করা হয়েছে",
    "upsell.save": "সুপারিশ সংরক্ষণ করুন",
    "upsell.saved": "আপসেল সুপারিশ সংরক্ষিত হয়েছে",
    "upsell.save_error": "আপসেল সংরক্ষণ করা যায়নি",
    "upsell.empty_catalog": "সুপারিশ সেট করতে আপনার ক্যাটালগে প্রোডাক্ট যোগ করুন।",
    "upsell.no_other_products": "আপনার স্টোরে আর কোনো প্রোডাক্ট নেই।",
    "upsell.max_limit": "প্রতি প্রোডাক্টে সর্বোচ্চ ১০টি সুপারিশ যোগ করা যাবে",
    "settings.personal_title": "ব্যক্তিগত অ্যাকাউন্ট তথ্য",
    "settings.change_photo": "ছবি পরিবর্তন করুন",
    "settings.full_name": "পূর্ণ নাম",
    "settings.personal_email": "ব্যক্তিগত ইমেইল",
    "settings.change": "পরিবর্তন",
    "settings.phone": "ফোন নম্বর",
    "settings.country": "দেশ",
    "settings.timezone": "টাইমজোন",
    "settings.select": "নির্বাচন করুন…",
    "settings.save_personal": "ব্যক্তিগত তথ্য সংরক্ষণ করুন",
    "settings.personal_saved": "ব্যক্তিগত অ্যাকাউন্ট তথ্য সংরক্ষিত হয়েছে",
    "settings.store_title": "স্টোর তথ্য",
    "settings.store_desc": "আপনার স্টোরের মূল পরিচিতি যা ট্রাই-অন পেজ, শেয়ার কার্ড এবং চেকআউট লিংকে ব্যবহৃত হবে।",
    "settings.your_store": "আপনার স্টোর",
    "settings.upload_logo": "স্টোর লোগো আপলোড করুন",
    "settings.logo_updated": "স্টোর লোগো আপডেট হয়েছে",
    "settings.store_name": "স্টোরের নাম",
    "settings.store_url": "স্টোর URL",
    "settings.store_dest_url": "স্টোর / অর্ডার গন্তব্য URL",
    "settings.save_store": "স্টোর তথ্য সংরক্ষণ করুন",
    "settings.store_saved": "স্টোর তথ্য সংরক্ষিত হয়েছে",
    "reviews.title": "ক্রেতার রিভিউ ও মডারেশন",
    "reviews.desc": "ক্রেতার রিভিউ অনুমোদন করুন, ছবি যাচাই করুন এবং উত্তর দিন।",
    "reviews.avg_rating": "গড় রেটিং",
    "reviews.distribution": "রেটিং বিন্যাস",
    "reviews.all_products": "সব প্রোডাক্ট",
    "reviews.all_ratings": "সব রেটিং",
    "reviews.empty_title": "এখনো কোনো ক্রেতার রিভিউ নেই",
    "reviews.empty_desc": "ট্রাই-অন অভিজ্ঞতা থেকে ক্রেতাদের পাঠানো রিভিউ এখানে অনুমোদনের জন্য দেখাবে।",
    "reviews.approve": "অনুমোদন",
    "reviews.reject": "বাতিল",
    "help.smart_size": "Smart Size ক্রেতার উচ্চতা, ওজন এবং আপনার সাইজ চার্ট অনুযায়ী সঠিক সাইজ সাজেস্ট করে।",
    "help.size_guard": "Size Guard কেনার আগেই ক্রেতাকে সাইজ টাইট বা ঢিলেঢালা হওয়ার সম্ভাবনা জানাবে।",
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
