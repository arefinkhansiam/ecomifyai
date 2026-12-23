import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { SkyBackdrop } from "./SkyBackdrop";
import demoBefore from "@/assets/demo-before.jpg";
import demoAfter from "@/assets/demo-after.jpg";
import { Sparkles, Upload, Shirt, CheckCircle2, ArrowRight, SlidersHorizontal } from "lucide-react";

const HERO_GARMENTS = [
  { id: "overshirt", name: "Tailored Linen Overshirt", price: "$98", fit: "Regular Fit · Size M" },
  { id: "blazer", name: "Structured Wool Blazer", price: "$165", fit: "Tailored Fit · Size M" },
  { id: "knit", name: "Merino Crewneck Knit", price: "$115", fit: "Relaxed Fit · Size L" },
];

const PIPELINE_STEPS = [
  { id: "upload", label: "1. Photo uploaded" },
  { id: "garment", label: "2. Clothing selected" },
  { id: "processing", label: "3. AI compositing" },
  { id: "result", label: "4. Before & After ready" },
] as const;

export function HeroSection() {
  const [stepIdx, setStepIdx] = useState(3);
  const [selectedGarment, setSelectedGarment] = useState(0);
  const [compareReveal, setCompareReveal] = useState(68);

  useEffect(() => {
    const id = window.setInterval(() => {
      setStepIdx((prev) => (prev + 1) % PIPELINE_STEPS.length);
    }, 2600);
    return () => window.clearInterval(id);
  }, []);

  const currentStep = PIPELINE_STEPS[stepIdx];
  const garment = HERO_GARMENTS[selectedGarment];

  return (
    <section className="bg-white pt-10 pb-14 lg:pt-16 lg:pb-20 overflow-hidden">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-[1.02fr_1.18fr] gap-10 lg:gap-12 items-center">
          {/* Left column */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#DBEAFE] bg-[#EEF4FF] px-3.5 py-1 text-[12px] font-semibold text-[#155EEF]">
              <Sparkles size={13} aria-hidden="true" />
              <span>AI Clothing Virtual Try-On</span>
            </div>

            <h1 className="mt-5 text-[36px] sm:text-[46px] lg:text-[54px] font-bold leading-[1.06] tracking-[-0.03em] text-[#111111]">
              Let Your Customers Try Before They Buy.
            </h1>

            <p className="mt-5 text-[16px] leading-[1.65] text-[#52525B] max-w-[500px]">
              Turn ordinary product pages into AI-powered virtual fitting experiences. Customers
              upload a photo or open their 2D live camera, try on your clothing, check Smart Size,
              and shop with more confidence.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to="/auth"
                search={{ mode: "signup" }}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#111111] hover:bg-[#262626] text-white text-[14px] font-medium px-6 py-3 transition-colors"
              >
                Get Started <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <a
                href="#how-it-works"
                className="min-h-[44px] inline-flex items-center justify-center rounded-lg bg-white border border-[#E4E4E7] hover:border-[#111111] text-[#111111] text-[14px] font-medium px-5 py-3 transition-colors"
              >
                See How It Works
              </a>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] text-[#52525B]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-[#155EEF]" aria-hidden="true" />
                AI Photo Try-On
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-[#155EEF]" aria-hidden="true" />
                2D Live Camera Try-On
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-[#155EEF]" aria-hidden="true" />
                Smart Size &amp; Mix &amp; Match
              </span>
            </div>
          </motion.div>

          {/* Right column: Animated Interactive Clothing Try-On Demonstration */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            <SkyBackdrop className="rounded-2xl p-4 sm:p-6">
              <div className="rounded-xl bg-white border border-[#E4E4E7] shadow-[0_24px_50px_-24px_rgba(17,17,17,0.32)] overflow-hidden">
                {/* Top status bar */}
                <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-[#E4E4E7] bg-[#FAFAFA]">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-2 w-2 rounded-full bg-[#155EEF]" />
                    <span className="text-[12px] font-semibold text-[#111111]">
                      Interactive Product Preview
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {PIPELINE_STEPS.map((st, idx) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setStepIdx(idx)}
                        className={`rounded-full px-2 py-0.5 text-[10px] font-medium transition-colors ${
                          idx === stepIdx
                            ? "bg-[#155EEF] text-white"
                            : "bg-[#E4E4E7]/70 text-[#52525B] hover:bg-[#E4E4E7]"
                        }`}
                      >
                        {idx + 1}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-[1.05fr_0.95fr] gap-4 items-stretch">
                  {/* Left: Before / Processing / After Visual */}
                  <div className="relative rounded-xl overflow-hidden border border-[#E4E4E7] bg-[#0B1220] min-h-[280px] sm:min-h-[320px]">
                    <img
                      src={demoBefore}
                      alt="Shopper uploaded full-body photo"
                      className="w-full h-full object-cover"
                    />

                    {currentStep.id === "result" && (
                      <img
                        src={demoAfter}
                        alt="AI clothing try-on result"
                        className="absolute inset-0 w-full h-full object-cover transition-all duration-300"
                        style={{ clipPath: `inset(0 ${100 - compareReveal}% 0 0)` }}
                      />
                    )}

                    {currentStep.id === "result" && (
                      <div
                        className="absolute inset-y-0 w-0.5 bg-white shadow"
                        style={{ left: `${compareReveal}%` }}
                      />
                    )}

                    <AnimatePresence mode="wait">
                      {currentStep.id === "processing" && (
                        <motion.div
                          key="proc"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="absolute inset-0 bg-[#0B1220]/70 backdrop-blur-[2px] flex flex-col items-center justify-center text-white p-4 text-center"
                        >
                          <div className="w-10 h-10 rounded-full border-2 border-[#38BDF8] border-t-transparent animate-spin mb-3" />
                          <div className="text-[13px] font-semibold">Generating AI Try-On...</div>
                          <div className="text-[11px] text-white/70 mt-1">{garment.name}</div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
                      <span className="rounded-md bg-black/65 backdrop-blur-sm px-2 py-1 text-[10px] font-medium text-white">
                        {currentStep.label}
                      </span>
                      {currentStep.id === "result" && (
                        <span className="rounded-md bg-[#155EEF] px-2 py-1 text-[10px] font-semibold text-white">
                          AI Preview
                        </span>
                      )}
                    </div>

                    {currentStep.id === "result" && (
                      <div className="absolute bottom-2.5 left-2.5 right-2.5 rounded-lg bg-black/65 backdrop-blur-sm px-3 py-2 flex items-center gap-2">
                        <SlidersHorizontal size={12} className="text-white shrink-0" />
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={compareReveal}
                          onChange={(e) => setCompareReveal(Number(e.target.value))}
                          aria-label="Hero before and after comparison slider"
                          className="w-full accent-[#38BDF8] cursor-pointer"
                        />
                      </div>
                    )}
                  </div>

                  {/* Right: Clothing Selector + Smart Size Preview */}
                  <div className="flex flex-col justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A] mb-2">
                        Select clothing item
                      </div>
                      <div className="space-y-2">
                        {HERO_GARMENTS.map((item, idx) => {
                          const active = selectedGarment === idx;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setSelectedGarment(idx);
                                setStepIdx(2);
                              }}
                              className={`w-full text-left rounded-lg border p-2.5 transition-all flex items-center justify-between gap-2 ${
                                active
                                  ? "border-[#155EEF] bg-[#EEF4FF]/70"
                                  : "border-[#E4E4E7] bg-white hover:bg-[#FAFAFA]"
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span
                                  className={`w-7 h-7 rounded-md grid place-items-center shrink-0 ${
                                    active ? "bg-[#155EEF] text-white" : "bg-[#F4F4F5] text-[#52525B]"
                                  }`}
                                >
                                  <Shirt size={14} />
                                </span>
                                <div className="min-w-0">
                                  <div className="text-[12.5px] font-semibold text-[#111111] truncate">
                                    {item.name}
                                  </div>
                                  <div className="text-[11px] text-[#71717A]">{item.fit}</div>
                                </div>
                              </div>
                              <span className="text-[12px] font-semibold text-[#111111] shrink-0">
                                {item.price}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-3">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-[#111111]">Smart Size &amp; Fit</span>
                        <span className="rounded bg-emerald-100 text-emerald-800 px-1.5 py-0.5 font-medium">
                          Recommended: M
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-[#52525B] m-0">
                        Regular fit predicted from height &amp; chest profile. Sample preview.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setStepIdx(3)}
                      className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#155EEF] hover:bg-[#1149C7] text-white text-[12.5px] font-semibold py-2.5 px-3 transition-colors"
                    >
                      <Upload size={13} /> Show Try-On Result
                    </button>
                  </div>
                </div>
              </div>
            </SkyBackdrop>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
