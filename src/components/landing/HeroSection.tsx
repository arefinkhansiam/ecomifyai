import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { SkyBackdrop } from "./SkyBackdrop";
import demoBefore from "@/assets/demo-before.jpg";
import demoAfter from "@/assets/demo-after.jpg";
import { Sparkles, Eye, Activity, CheckCircle2 } from "lucide-react";

const CAPABILITIES = [
  "AI Virtual Try-On",
  "Product Visualisation",
  "Storefront Integration",
  "Smart Analytics",
];

const SAMPLE_BARS = [28, 36, 32, 46, 52, 64, 72, 86];

export function HeroSection() {
  return (
    <section className="bg-white pt-10 pb-12 lg:pt-14 lg:pb-16">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-[1.02fr_1.18fr] gap-10 lg:gap-12 items-center">
          {/* Left column */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="inline-flex items-center gap-1.5 rounded-md bg-[#EEF4FF] px-3 py-1 text-[12px] font-semibold text-[#155EEF]">
              <Sparkles size={13} aria-hidden="true" />
              <span>AI Product Try-On Platform</span>
            </div>

            <h1 className="mt-5 text-[36px] sm:text-[46px] lg:text-[54px] font-bold leading-[1.07] tracking-[-0.03em] text-[#111111]">
              Let customers see products before they buy.
            </h1>

            <p className="mt-5 text-[16px] leading-[1.6] text-[#595959] max-w-[490px]">
              Bring products to life with AI-powered virtual try-on experiences. Help shoppers
              visualise what they're buying and make online shopping more interactive.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to="/auth"
                search={{ mode: "signup" }}
                className="min-h-[44px] inline-flex items-center justify-center rounded-lg bg-[#111111] hover:bg-[#262626] text-white text-[14px] font-medium px-6 py-3 transition-colors"
              >
                Get Started
              </Link>
              <Link
                to="/try-ar"
                className="min-h-[44px] inline-flex items-center justify-center rounded-lg bg-white border border-[#E8EBF0] hover:border-[#111111] text-[#111111] text-[14px] font-medium px-5 py-3 transition-colors"
              >
                Explore Easibie
              </Link>
            </div>
          </motion.div>

          {/* Right column: Cobalt sky backdrop + overlapping SaaS preview */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            <SkyBackdrop className="rounded-2xl p-4 sm:p-6 lg:p-7">
              <div className="grid grid-cols-1 sm:grid-cols-[0.82fr_1.18fr] gap-4 items-end">
                {/* Floating left card: Try-On Activity & Gauge */}
                <div className="rounded-xl bg-white border border-[#E8EBF0] p-4 shadow-[0_20px_40px_-20px_rgba(17,17,17,0.28)]">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-[#111111]">
                      Try-On Activity
                    </span>
                    <span className="text-[10px] font-medium text-[#595959]">Sample view</span>
                  </div>

                  {/* Clean SVG semi-circle gauge */}
                  <div className="mt-3 flex flex-col items-center">
                    <svg
                      viewBox="0 0 160 88"
                      className="w-36 h-20"
                      aria-hidden="true"
                    >
                      <path
                        d="M 16 78 A 64 64 0 0 1 144 78"
                        fill="none"
                        stroke="#E8EBF0"
                        strokeWidth="12"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 16 78 A 64 64 0 0 1 118 30"
                        fill="none"
                        stroke="#155EEF"
                        strokeWidth="12"
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="-mt-7 text-center">
                      <div className="text-[20px] font-bold text-[#111111] leading-none">
                        Active
                      </div>
                      <div className="text-[11px] text-[#595959] mt-1">Widget ready</div>
                    </div>
                  </div>

                  <div className="mt-5 space-y-2.5 border-t border-[#E8EBF0] pt-3 text-[12px]">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-[#595959]">
                        <Eye size={13} className="text-[#155EEF]" aria-hidden="true" />
                        Product Views
                      </span>
                      <span className="font-semibold text-[#111111]">Tracked</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-[#595959]">
                        <Activity size={13} className="text-[#155EEF]" aria-hidden="true" />
                        Photo Try-Ons
                      </span>
                      <span className="font-semibold text-[#111111]">Ready</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-[#595959]">
                        <CheckCircle2 size={13} className="text-[#155EEF]" aria-hidden="true" />
                        QR & Embed
                      </span>
                      <span className="font-semibold text-[#111111]">Live</span>
                    </div>
                  </div>
                </div>

                {/* Main right SaaS studio card */}
                <div className="rounded-xl bg-white border border-[#E8EBF0] p-4 sm:p-5 shadow-[0_24px_50px_-24px_rgba(17,17,17,0.32)]">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E8EBF0]">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={demoBefore}
                        alt="Sample product garment thumbnail"
                        width={36}
                        height={36}
                        className="w-9 h-9 rounded-lg object-cover border border-[#E8EBF0] shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-[13px] font-semibold text-[#111111] truncate">
                          Linen Overshirt
                        </div>
                        <div className="text-[11px] text-[#595959] truncate">
                          Apparel · Photo Try-On
                        </div>
                      </div>
                    </div>
                    <span className="inline-flex items-center rounded-md bg-[#EEF4FF] px-2 py-1 text-[11px] font-semibold text-[#155EEF] shrink-0">
                      Published
                    </span>
                  </div>

                  {/* Product -> Result visual preview */}
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-lg bg-[#F6F7F9] border border-[#E8EBF0] p-2">
                      <div className="text-[10px] font-medium text-[#595959] mb-1.5">
                        Uploaded Photo
                      </div>
                      <img
                        src={demoBefore}
                        alt="Shopper photo before virtual try-on"
                        width={240}
                        height={240}
                        fetchPriority="high"
                        className="w-full h-28 object-cover rounded-md"
                      />
                    </div>
                    <div className="rounded-lg bg-[#F6F7F9] border border-[#E8EBF0] p-2">
                      <div className="text-[10px] font-medium text-[#155EEF] mb-1.5">
                        Try-On Preview
                      </div>
                      <img
                        src={demoAfter}
                        alt="AI-composited virtual try-on preview"
                        width={240}
                        height={240}
                        fetchPriority="high"
                        className="w-full h-28 object-cover rounded-md"
                      />
                    </div>
                  </div>

                  {/* Engagement mini chart */}
                  <div className="mt-4 pt-3 border-t border-[#E8EBF0]">
                    <div className="flex items-center justify-between text-[11px] mb-2">
                      <span className="font-medium text-[#111111]">
                        Illustrative Engagement Trend
                      </span>
                      <span className="text-[#595959]">Sessions</span>
                    </div>
                    <div className="flex items-end gap-1.5 h-12" aria-hidden="true">
                      {SAMPLE_BARS.map((height, idx) => (
                        <div
                          key={idx}
                          className="flex-1 rounded-t-sm"
                          style={{
                            height: `${height}%`,
                            background: idx >= 6 ? "#155EEF" : "#DBE6FE",
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </SkyBackdrop>
          </motion.div>
        </div>

        {/* Capabilities strip immediately below hero */}
        <div className="mt-12 pt-8 border-t border-[#E8EBF0] flex flex-col md:flex-row md:items-center justify-between gap-5">
          <p className="text-[13px] font-medium text-[#595959] m-0">
            Built for modern e-commerce experiences.
          </p>
          <ul className="flex flex-wrap items-center gap-x-8 gap-y-2.5 text-[14px] font-semibold text-[#111111]">
            {CAPABILITIES.map((cap, idx) => (
              <li key={cap} className="flex items-center gap-3">
                {idx > 0 && (
                  <span className="hidden sm:inline-block h-3.5 w-px bg-[#E8EBF0]" aria-hidden="true" />
                )}
                <span>{cap}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
