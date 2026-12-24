import {
  BarChart2,
  Box,
  Calculator,
  Calendar,
  Coins,
  LayoutDashboard,
  Link2,
  Percent,
  Ruler,
  Settings,
  Shirt,
  Sparkles,
  Tag,
} from "lucide-react";
import { EasibieLogo } from "@/components/EasibieLogo";

const POPULAR_TOOLS = [
  { name: "Profit Calculator", icon: Calculator, bg: "bg-emerald-50 text-emerald-600" },
  { name: "Size Chart Manager", icon: Ruler, bg: "bg-blue-50 text-[#155EEF]" },
  { name: "Product Pricing", icon: Tag, bg: "bg-sky-50 text-sky-600" },
  { name: "Title Generator", icon: Sparkles, bg: "bg-indigo-50 text-indigo-600" },
  { name: "Discount Calculator", icon: Percent, bg: "bg-amber-50 text-amber-600" },
];

export function DashboardShowcaseSection() {
  return (
    <section className="bg-[#F4F7FC] py-16 lg:py-24 border-y border-[#E4E7EC]">
      <div className="mx-auto max-w-[1140px] px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-[28px] sm:text-[36px] lg:text-[40px] font-bold leading-[1.14] tracking-[-0.025em] text-[#09090B]">
            Everything you need for a better shopping experience.
          </h2>
          <p className="mt-3 text-[15.5px] text-[#52525B]">
            Bring virtual try-on, intelligent sizing and product discovery together in one simple
            platform.
          </p>
        </div>

        {/* Full Easibie Dashboard Mockup */}
        <div className="mt-10 rounded-2xl border border-[#E4E4E7] bg-white shadow-[0_24px_60px_-28px_rgba(15,23,42,0.16)] overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-[200px_minmax(0,1fr)]">
            {/* Sidebar */}
            <div className="border-b md:border-b-0 md:border-r border-[#E4E4E7] bg-[#FAFAFA] p-4 flex flex-col gap-1">
              <div className="pb-3 mb-2 border-b border-[#E4E4E7]">
                <EasibieLogo size="sm" textColor="text-[#09090B]" />
              </div>
              <div className="flex items-center gap-2 rounded-lg bg-[#EEF4FF] text-[#155EEF] px-3 py-2 text-[12.5px] font-semibold">
                <LayoutDashboard size={14} /> Dashboard
              </div>
              <div className="flex items-center gap-2 rounded-lg px-3 py-2 text-[12.5px] font-medium text-[#52525B]">
                <Shirt size={14} /> Try-On
              </div>
              <div className="flex items-center gap-2 rounded-lg px-3 py-2 text-[12.5px] font-medium text-[#52525B]">
                <Link2 size={14} /> E-commerce Integration
              </div>
              <div className="flex items-center gap-2 rounded-lg px-3 py-2 text-[12.5px] font-medium text-[#52525B]">
                <Calculator size={14} /> Utility Tools
              </div>
              <div className="flex items-center gap-2 rounded-lg px-3 py-2 text-[12.5px] font-medium text-[#52525B]">
                <BarChart2 size={14} /> Analytics
              </div>
              <div className="flex items-center gap-2 rounded-lg px-3 py-2 text-[12.5px] font-medium text-[#52525B]">
                <Settings size={14} /> Settings
              </div>
            </div>

            {/* Dashboard Main Panel */}
            <div className="p-5 sm:p-7 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-[18px] font-bold text-[#09090B]">Dashboard</div>
                <span className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-1 text-[11.5px] font-semibold text-[#09090B]">
                  Growth Plan · 500 Credits
                </span>
              </div>

              {/* Metrics Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-4">
                  <div className="flex items-center gap-2 text-[12px] text-[#52525B]">
                    <Coins size={14} className="text-[#155EEF]" /> Available Credits
                  </div>
                  <div className="mt-2 text-[22px] font-bold text-[#09090B]">500 / 500</div>
                  <div className="mt-2.5 h-1.5 w-full rounded-full bg-[#E4E4E7] overflow-hidden">
                    <div className="h-full w-full rounded-full bg-[#155EEF]" />
                  </div>
                </div>

                <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-4">
                  <div className="flex items-center gap-2 text-[12px] text-[#52525B]">
                    <Box size={14} className="text-emerald-600" /> Product Capacity
                  </div>
                  <div className="mt-2 text-[22px] font-bold text-[#09090B]">12 / 50</div>
                  <div className="mt-2.5 h-1.5 w-full rounded-full bg-[#E4E4E7] overflow-hidden">
                    <div className="h-full w-1/4 rounded-full bg-emerald-600" />
                  </div>
                </div>

                <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-4">
                  <div className="flex items-center gap-2 text-[12px] text-[#52525B]">
                    <Calendar size={14} className="text-[#155EEF]" /> Billing Cycle
                  </div>
                  <div className="mt-2 text-[17px] font-bold text-[#09090B]">Monthly Reset</div>
                  <div className="mt-1 text-[11.5px] text-[#71717A]">
                    1 credit per new AI Try-On image
                  </div>
                </div>
              </div>

              {/* Popular Tools Row */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[13px] font-semibold text-[#09090B]">Utility Tools</span>
                  <span className="text-[11.5px] font-medium text-[#155EEF]">
                    1 credit per completed run
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {POPULAR_TOOLS.map((tool) => {
                    const Icon = tool.icon;
                    return (
                      <div
                        key={tool.name}
                        className="rounded-xl border border-[#E4E4E7] bg-white p-3 text-center flex flex-col items-center gap-2"
                      >
                        <span className={`w-9 h-9 rounded-lg grid place-items-center ${tool.bg}`}>
                          <Icon size={16} />
                        </span>
                        <span className="text-[11.5px] font-medium text-[#09090B] leading-tight">
                          {tool.name}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
