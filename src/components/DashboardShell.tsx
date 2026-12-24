import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Box,
  BarChart2,
  Link as LinkIcon,
  CreditCard,
  Settings,
  HelpCircle,
  Crown,
  Activity,
  Upload,
  ChevronDown,
  BookOpen,
  ShoppingBag,
  FlaskConical,
  ShieldCheck,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  LogOut,
  Wand2,
  HeartPulse,
  Sparkles,
  Images,
  Palette,
  PlayCircle,
  LineChart,
  TestTube2,
  Ruler,
  Search,
  Star,
  Calculator,
  Layers,
} from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { useLanguage } from "@/lib/i18n";
import { AiChatbot } from "./AiChatbot";

const dashboardTheme = {
  background: "#FAFAFA",
  "--bg": "#FAFAFA",
  "--surface": "#FFFFFF",
  "--card": "#FFFFFF",
  "--border": "#E4E4E7",
  "--ink": "#09090B",
  "--ink-soft": "#52525B",
  "--primary": "#155EEF",
  "--primary-light": "#60A5FA",
  "--accent": "#155EEF",
  "--muted": "#71717A",
} as CSSProperties;

const NAV_CORE = [
  { to: "/dashboard", label: "Overview", tKey: "nav.overview", icon: LayoutDashboard, exact: true },
  { to: "/dashboard/products", label: "Products", tKey: "nav.products", icon: Box },
  { to: "/dashboard/upload", label: "New Try-On", tKey: "nav.new_tryon", icon: Upload },
  { to: "/dashboard/upsell", label: "Upsell", tKey: "nav.upsell", icon: Layers },
] as const;

const NAV_STOREFRONT = [
  { to: "/dashboard/storefront", label: "Storefront", tKey: "nav.storefront_workspace", icon: Palette },
  { to: "/dashboard/commerce", label: "Commerce & Sizing", tKey: "nav.commerce_sizing", icon: Ruler },
  { to: "/dashboard/embed", label: "Embed & Share", tKey: "nav.embed_share", icon: LinkIcon },
  { to: "/dashboard/tools", label: "Utility Tools", tKey: "nav.tools", icon: Calculator },
  { to: "/dashboard/shopify", label: "Store Integration", tKey: "nav.store_integration", icon: ShoppingBag },
] as const;

type NavItem = {
  to: string;
  label: string;
  tKey: string;
  icon: any;
  exact?: boolean;
  children?: readonly { to: string; label: string; tKey: string }[];
};

const NAV_INSIGHTS: readonly NavItem[] = [
  {
    to: "/dashboard/analytics",
    label: "Analytics",
    tKey: "nav.analytics",
    icon: BarChart2,
    children: [
      { to: "/dashboard/behaviour", label: "Session Logs", tKey: "nav.session_logs" },
      { to: "/dashboard/intelligence", label: "Product Intelligence", tKey: "nav.product_intelligence" },
      { to: "/dashboard/health", label: "Store Health", tKey: "nav.store_health" },
    ],
  },
  { to: "/dashboard/reviews", label: "Reviews", tKey: "nav.reviews", icon: Star },
];

const NAV_ACCOUNT = [
  { to: "/dashboard/billing", label: "Billing", tKey: "nav.billing", icon: CreditCard },
  { to: "/dashboard/settings", label: "Settings", tKey: "nav.settings", icon: Settings },
] as const;

const FAQ_ITEMS = [
  {
    q: "How do I add Easibie to my Shopify store?",
    a: "Open Store Integration to connect via OAuth, or copy the widget snippet from Embed & Share into your product template.",
  },
  {
    q: "Which image format works best for AI Photo Try-On?",
    a: "Upload a clean JPG, PNG, or WebP product photo on a neutral background for the sharpest AI Try-On results.",
  },
  {
    q: "How does Furniture Try-On work?",
    a: "Customers upload or capture a photo of their room and AI places the furniture item realistically in the scene.",
  },
  {
    q: "How are analytics tracked?",
    a: "Every try-on view, camera session, AI generation, and dwell time is recorded automatically from the storefront widget.",
  },
];

export function DashboardShell({ title, children }: { title: string; children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { user } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const [plan, setPlan] = useState<string>("free");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [storeName, setStoreName] = useState<string>("My Store");
  const [fullName, setFullName] = useState<string>("");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutConfirm, setLogoutConfirm] = useState(false);
  const [openMenu, setOpenMenu] = useState<null | "profile" | "help">(null);
  const [analyticsOpen, setAnalyticsOpen] = useState(() =>
    ["/dashboard/analytics", "/dashboard/behaviour", "/dashboard/intelligence", "/dashboard/health"].some(
      (p) => pathname === p || pathname.startsWith(`${p}/`),
    ),
  );
  const popRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (
      ["/dashboard/analytics", "/dashboard/behaviour", "/dashboard/intelligence", "/dashboard/health"].some(
        (p) => pathname === p || pathname.startsWith(`${p}/`),
      )
    ) {
      setAnalyticsOpen(true);
    }
  }, [pathname]);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("user_plans")
      .select("plan")
      .eq("user_id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (data?.plan) setPlan(data.plan);
      });
    supabase
      .from("profiles")
      .select("avatar_url, business_name, store_name, full_name")
      .eq("id", user.id)
      .maybeSingle()
      .then(async ({ data }: any) => {
        const path = data?.avatar_url;
        const name = data?.business_name || data?.store_name || data?.full_name;
        if (name) setStoreName(name);
        if (data?.full_name) setFullName(data.full_name);
        if (path) {
          const { data: signed } = await supabase.storage.from("avatars").createSignedUrl(path, 3600);
          setAvatarUrl(signed?.signedUrl ?? null);
        }
      });
  }, [user]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (popRef.current && !popRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const signOut = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  const isActive = (to: string, exact?: boolean) => (exact ? pathname === to : pathname.startsWith(to));
  const isPaid = plan !== "free";
  const displayName = fullName || storeName || user?.email?.split("@")[0] || "Account";
  const initial = (displayName?.[0] ?? "?").toUpperCase();

  const renderNavGroup = (
    heading: string,
    items: readonly NavItem[],
    isCollapsed: boolean,
  ) => (
    <div className="mb-4">
      {!isCollapsed && heading && (
        <div className="px-2.5 pb-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-[#71717A]">
          {heading}
        </div>
      )}
      <div className="space-y-0.5">
        {items.map((n) => {
          const hasChildren = Boolean(n.children && n.children.length > 0);
          const childActive = hasChildren
            ? n.children!.some((c) => isActive(c.to))
            : false;
          const active = isActive(n.to, n.exact) || childActive;
          const Icon = n.icon;
          const localizedLabel = t(n.tKey, n.label);
          return (
            <div key={n.to}>
              <div className="flex items-center">
                <Link
                  to={n.to}
                  title={isCollapsed ? localizedLabel : undefined}
                  className={`group flex flex-1 items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors ${
                    active
                      ? "bg-[#EEF4FF] text-[#155EEF]"
                      : "text-[#52525B] hover:bg-[#F4F4F5]/80 hover:text-[#09090B]"
                  } ${isCollapsed ? "justify-center px-0" : ""}`}
                >
                  {Icon ? (
                    <Icon
                      size={16}
                      strokeWidth={active ? 2.1 : 1.75}
                      className={active ? "text-[#155EEF] shrink-0" : "text-[#71717A] group-hover:text-[#09090B] shrink-0"}
                    />
                  ) : (
                    <span className="w-4 shrink-0" />
                  )}
                  {!isCollapsed && <span className="truncate flex-1">{localizedLabel}</span>}
                </Link>
                {hasChildren && !isCollapsed && (
                  <button
                    type="button"
                    onClick={() => setAnalyticsOpen((o) => !o)}
                    aria-label="Toggle Analytics subpages"
                    className="ml-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#71717A] hover:bg-[#F4F4F5] hover:text-[#09090B]"
                  >
                    <ChevronDown
                      size={14}
                      className={`transition-transform ${analyticsOpen ? "rotate-180" : ""}`}
                    />
                  </button>
                )}
              </div>
              {hasChildren && !isCollapsed && analyticsOpen && (
                <div className="mt-0.5 ml-4 border-l border-[#E4E4E7] pl-2.5 space-y-0.5">
                  {n.children!.map((sub) => {
                    const subActive = isActive(sub.to);
                    return (
                      <Link
                        key={sub.to}
                        to={sub.to}
                        className={`block rounded-md px-2.5 py-1.5 text-[12px] font-medium transition-colors truncate ${
                          subActive
                            ? "bg-[#EEF4FF] text-[#155EEF]"
                            : "text-[#52525B] hover:bg-[#F4F4F5]/80 hover:text-[#09090B]"
                        }`}
                      >
                        {t(sub.tKey, sub.label)}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderSidebarNav = (isCollapsed: boolean) => (
    <>
      {renderNavGroup(t("nav.core", "Core"), NAV_CORE, isCollapsed)}
      {renderNavGroup(t("nav.storefront", "Storefront"), NAV_STOREFRONT, isCollapsed)}
      {renderNavGroup(t("nav.insights", "Insights"), NAV_INSIGHTS, isCollapsed)}
      {renderNavGroup(t("nav.account", "Account"), NAV_ACCOUNT, isCollapsed)}
    </>
  );

  return (
    <div className="min-h-screen flex bg-[#FAFAFA] text-[#09090B]" style={dashboardTheme}>
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden md:flex flex-col fixed left-0 top-0 bottom-0 z-30 border-r border-[#E4E4E7] bg-white transition-[width] duration-200 ${
          collapsed ? "w-16" : "w-60"
        }`}
      >
        {/* Brand + Collapse Toggle */}
        <div className={`h-14 flex items-center border-b border-[#E4E4E7] px-3 ${collapsed ? "justify-center" : "justify-between"}`}>
          {!collapsed && (
            <Link to="/dashboard" className="flex items-center gap-2.5 min-w-0">
              <img src="/easibie-icon.svg" alt="Easibie" className="w-7 h-7 rounded-md shrink-0" />
              <div className="min-w-0">
                <div className="text-[13.5px] font-semibold tracking-tight text-[#09090B] truncate">Easibie</div>
                <div className="text-[10px] text-[#71717A] truncate">{storeName}</div>
              </div>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="flex h-7 w-7 items-center justify-center rounded-md text-[#71717A] hover:bg-[#F4F4F5] hover:text-[#09090B] transition-colors"
          >
            {collapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-2.5 py-3">
          {renderSidebarNav(collapsed)}
        </nav>

        {/* Plan Footer */}
        <div className="border-t border-[#E4E4E7] p-2.5">
          {!isPaid && !collapsed && (
            <Link
              to="/dashboard/billing"
              className="flex items-center justify-between rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2 text-[12px] font-medium text-[#09090B] hover:border-[#D4D4D8] transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <Crown size={13} className="text-[#155EEF]" /> Upgrade plan
              </span>
              <span className="text-[#71717A]">→</span>
            </Link>
          )}
          {!isPaid && collapsed && (
            <Link
              to="/dashboard/billing"
              title="Upgrade plan"
              className="flex h-9 w-full items-center justify-center rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] text-[#155EEF] hover:bg-[#F4F4F5]"
            >
              <Crown size={15} />
            </Link>
          )}
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-[2px]" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 flex w-72 max-w-[82vw] flex-col bg-white border-r border-[#E4E4E7] h-full">
            <div className="h-14 flex items-center justify-between px-4 border-b border-[#E4E4E7]">
              <div className="flex items-center gap-2.5">
                <img src="/easibie-icon.svg" alt="Easibie" className="w-7 h-7 rounded-md" />
                <span className="text-[14px] font-semibold text-[#09090B]">Easibie</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation"
                className="flex h-8 w-8 items-center justify-center rounded-md text-[#71717A] hover:bg-[#F4F4F5]"
              >
                <X size={16} />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4">
              {renderSidebarNav(false)}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col min-h-screen min-w-0 transition-[margin] duration-200 ${collapsed ? "md:ml-16" : "md:ml-60"}`}>
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-20 h-14 border-b border-[#E4E4E7] bg-white/95 backdrop-blur-sm px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="md:hidden flex h-8 w-8 items-center justify-center rounded-md border border-[#E4E4E7] text-[#52525B] hover:bg-[#F4F4F5]"
            >
              <Menu size={16} />
            </button>
            <div className="flex items-center gap-2 text-[13px] min-w-0">
              <span className="hidden sm:inline text-[#71717A]">Dashboard</span>
              <span className="hidden sm:inline text-[#D4D4D8]">/</span>
              <span className="font-semibold text-[#09090B] truncate">{title}</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 relative" ref={popRef}>
            <div className="inline-flex rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-0.5" role="group" aria-label="Language switcher">
              <button
                type="button"
                onClick={() => setLang("en")}
                className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                  lang === "en" ? "bg-white text-[#155EEF] shadow-xs" : "text-[#71717A] hover:text-[#09090B]"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang("bn")}
                className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                  lang === "bn" ? "bg-white text-[#155EEF] shadow-xs" : "text-[#71717A] hover:text-[#09090B]"
                }`}
              >
                বাংলা
              </button>
            </div>

            <Link
              to="/dashboard/upload"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[#1149C7] transition-colors"
            >
              <Upload size={13} /> {t("topbar.new_tryon", "New Try-On")}
            </Link>

            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === "help" ? null : "help")}
              aria-label="Help & FAQ"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#09090B] transition-colors"
            >
              <HelpCircle size={16} />
            </button>

            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === "profile" ? null : "profile")}
              className="flex items-center gap-2 rounded-lg border border-[#E4E4E7] bg-white pl-1.5 pr-2.5 py-1 hover:bg-[#FAFAFA] transition-colors"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#09090B] text-[11px] font-semibold text-white overflow-hidden">
                {avatarUrl ? <img src={avatarUrl} alt="" className="h-full w-full object-cover" /> : initial}
              </span>
              <span className="hidden sm:inline text-[12.5px] font-medium text-[#09090B] max-w-[130px] truncate">
                {displayName}
              </span>
              <ChevronDown size={13} className="text-[#71717A]" />
            </button>

            {/* Help Popover */}
            {openMenu === "help" && (
              <div className="absolute right-0 top-11 w-96 max-w-[92vw] rounded-xl border border-[#E4E4E7] bg-white shadow-lg z-50 overflow-hidden">
                <div className="border-b border-[#E4E4E7] px-4 py-3 flex items-center justify-between">
                  <span className="text-[13px] font-semibold text-[#09090B]">Help & Documentation</span>
                  <span className="text-[11px] text-[#71717A]">AI Try-On</span>
                </div>
                <div className="max-h-72 overflow-y-auto p-2 space-y-1">
                  {FAQ_ITEMS.map((f) => (
                    <details key={f.q} className="rounded-lg p-2 hover:bg-[#FAFAFA]">
                      <summary className="cursor-pointer text-[12.5px] font-medium text-[#09090B] list-none flex items-start gap-2">
                        <BookOpen size={13} className="mt-0.5 shrink-0 text-[#155EEF]" />
                        {f.q}
                      </summary>
                      <p className="mt-1.5 pl-5 text-[12px] leading-relaxed text-[#52525B] m-0">{f.a}</p>
                    </details>
                  ))}
                </div>
                <a
                  href="mailto:support@easibie.app"
                  className="block border-t border-[#E4E4E7] bg-[#FAFAFA] px-4 py-2.5 text-center text-[12px] font-medium text-[#155EEF] hover:bg-[#F4F4F5]"
                >
                  Contact support →
                </a>
              </div>
            )}

            {/* Profile Popover */}
            {openMenu === "profile" && (
              <div className="absolute right-0 top-11 w-64 rounded-xl border border-[#E4E4E7] bg-white shadow-lg z-50 overflow-hidden">
                <div className="border-b border-[#E4E4E7] px-4 py-3">
                  <div className="text-[13px] font-semibold text-[#09090B] truncate">{displayName}</div>
                  <div className="text-[11.5px] text-[#71717A] truncate">{user?.email}</div>
                  <div className="mt-1.5 inline-flex items-center rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-0.5 text-[10px] font-medium uppercase text-[#52525B]">
                    {plan} plan
                  </div>
                </div>
                <div className="py-1">
                  <Link
                    to="/dashboard/settings"
                    onClick={() => setOpenMenu(null)}
                    className="block px-4 py-2 text-[12.5px] text-[#09090B] hover:bg-[#F4F4F5]"
                  >
                    Account settings
                  </Link>
                  <Link
                    to="/dashboard/billing"
                    onClick={() => setOpenMenu(null)}
                    className="block px-4 py-2 text-[12.5px] text-[#09090B] hover:bg-[#F4F4F5]"
                  >
                    Billing & plans
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      setLogoutConfirm(true);
                    }}
                    className="flex w-full items-center gap-2 px-4 py-2 text-left text-[12.5px] text-red-600 hover:bg-red-50"
                  >
                    <LogOut size={13} /> Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 md:p-8">
          <div className="max-w-[1200px] mx-auto">{children}</div>
        </main>
      </div>

      {/* Logout Confirmation Dialog */}
      {logoutConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-sm rounded-xl border border-[#E4E4E7] bg-white p-5 shadow-xl">
            <h3 className="text-[15px] font-semibold text-[#09090B] m-0">Sign out of Easibie?</h3>
            <p className="mt-1.5 text-[13px] text-[#71717A] m-0">
              You will need to sign back in to manage products and view analytics.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setLogoutConfirm(false)}
                className="rounded-lg border border-[#E4E4E7] bg-white px-3.5 py-2 text-[12.5px] font-medium text-[#09090B] hover:bg-[#F4F4F5]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={signOut}
                className="rounded-lg bg-red-600 px-3.5 py-2 text-[12.5px] font-medium text-white hover:bg-red-700"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      )}

      <AiChatbot />
    </div>
  );
}

export function DashboardLayoutRoute() {
  return <Outlet />;
}
