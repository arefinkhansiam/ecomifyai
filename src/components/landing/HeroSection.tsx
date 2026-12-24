import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart2,
  Calculator,
  LayoutDashboard,
  Link2,
  Settings,
  Shirt,
  Sparkles,
  Upload,
} from "lucide-react";
import { EasibieLogo } from "@/components/EasibieLogo";
import demoBefore from "@/assets/demo-before.jpg";
import demoAfter from "@/assets/demo-after.jpg";

export function HeroSection() {
  return (
    <section className="bg-white pt-10 pb-14 lg:pt-16 lg:pb-20 overflow-hidden">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-[0.95fr_1.15fr] gap-10 lg:gap-12 items-center">
          {/* Left Column */}
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#DBEAFE] bg-[#EEF4FF] px-3.5 py-1 text-[12px] font-semibold text-[#155EEF]">
              <Sparkles size={13} aria-hidden="true" />
              <span>AI-Powered E-commerce Tool</span>
            </div>

            <h1 className="mt-5 text-[38px] sm:text-[48px] lg:text-[54px] font-bold leading-[1.06] tracking-[-0.03em] text-[#09090B]">
              Let customers try before they buy.
            </h1>

            <p className="mt-5 text-[16px] leading-[1.6] text-[#52525B] max-w-[490px]">
              Give shoppers a more confident way to discover their perfect look with AI-powered
              virtual try-on and intelligent sizing tools.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to="/auth"
                search={{ mode: "signup" }}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#155EEF] hover:bg-[#1149C7] text-white text-[14px] font-semibold px-5 py-2.5 transition-colors shadow-xs"
              >
                Get Started <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <a
                href="#features"
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-lg bg-white border border-[#E4E4E7] hover:border-[#09090B] text-[#09090B] text-[14px] font-medium px-5 py-2.5 transition-colors"
              >
                Explore Features <ArrowRight size={14} aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Right Column: Realistic Easibie Dashboard Preview */}
          <div className="rounded-2xl border border-[#E4E4E7] bg-[#F4F7FC] p-3 sm:p-4 shadow-[0_24px_60px_-24px_rgba(15,23,42,0.18)]">
            <div className="rounded-xl border border-[#E4E4E7] bg-white overflow-hidden">
              {/* Browser Top Dots */}
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#E4E4E7] bg-[#FAFAFA]">
                <EasibieLogo size="sm" textColor="text-[#09090B]" />
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#E4E4E7]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#E4E4E7]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#E4E4E7]" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-[155px_minmax(0,1fr)]">
                {/* Mini Sidebar */}
                <div className="hidden sm:flex flex-col gap-1 border-r border-[#E4E4E7] bg-[#FAFAFA] p-2.5 text-[11.5px] font-medium text-[#52525B]">
                  <div className="flex items-center gap-2 rounded-md bg-[#EEF4FF] text-[#155EEF] px-2.5 py-1.5">
                    <LayoutDashboard size={13} /> Dashboard
                  </div>
                  <div className="flex items-center gap-2 rounded-md px-2.5 py-1.5">
                    <Shirt size={13} /> Try-On
                  </div>
                  <div className="flex items-center gap-2 rounded-md px-2.5 py-1.5">
                    <Link2 size={13} /> E-commerce Integration
                  </div>
                  <div className="flex items-center gap-2 rounded-md px-2.5 py-1.5">
                    <Calculator size={13} /> Utility Tools
                  </div>
                  <div className="flex items-center gap-2 rounded-md px-2.5 py-1.5">
                    <BarChart2 size={13} /> Analytics
                  </div>
                  <div className="flex items-center gap-2 rounded-md px-2.5 py-1.5">
                    <Settings size={13} /> Settings
                  </div>
                </div>

                {/* Main Preview Stage */}
                <div className="p-4 sm:p-5">
                  <div className="text-center">
                    <div className="text-[14px] font-bold text-[#09090B]">AI Photo Try-On</div>
                    <div className="text-[11px] text-[#71717A] mt-0.5">
                      Upload a photo to preview clothing fit
                    </div>
                    <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-3.5 py-1.5 text-[11.5px] font-semibold text-white">
                      <Upload size={12} aria-hidden="true" /> Upload Image
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2.5">
                    <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] overflow-hidden">
                      <img
                        src={demoBefore}
                        alt="Original customer photo"
                        className="w-full h-44 sm:h-48 object-cover object-top"
                      />
                    </div>
                    <ArrowRight size={18} className="text-[#155EEF] shrink-0" aria-hidden="true" />
                    <div className="rounded-xl border border-[#DBEAFE] bg-[#EEF4FF]/30 overflow-hidden">
                      <img
                        src={demoAfter}
                        alt="AI-generated clothing try-on result"
                        className="w-full h-44 sm:h-48 object-cover object-top"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
