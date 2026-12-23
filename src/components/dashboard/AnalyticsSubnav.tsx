import { Link, useRouterState } from "@tanstack/react-router";
import { useLanguage } from "@/lib/i18n";
import { BarChart2, Activity, TrendingUp, ShieldCheck } from "lucide-react";

const TABS = [
  { to: "/dashboard/analytics", label: "Performance", tKey: "analytics.performance", icon: BarChart2 },
  { to: "/dashboard/behaviour", label: "Session Logs", tKey: "nav.session_logs", icon: Activity },
  { to: "/dashboard/intelligence", label: "Product Intelligence", tKey: "nav.product_intelligence", icon: TrendingUp },
  { to: "/dashboard/health", label: "Store Health", tKey: "nav.store_health", icon: ShieldCheck },
] as const;

export function AnalyticsSubnav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { t } = useLanguage();

  return (
    <div className="mb-5 flex flex-wrap items-center gap-1.5 border-b border-[#E4E4E7] pb-3">
      {TABS.map((tab) => {
        const active = pathname === tab.to || pathname.startsWith(`${tab.to}/`);
        const Icon = tab.icon;
        return (
          <Link
            key={tab.to}
            to={tab.to}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
              active
                ? "bg-[#EEF4FF] text-[#155EEF]"
                : "text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#09090B]"
            }`}
          >
            <Icon size={14} />
            <span>{t(tab.tKey, tab.label)}</span>
          </Link>
        );
      })}
    </div>
  );
}
