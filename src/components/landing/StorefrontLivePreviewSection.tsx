import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import demoBefore from "@/assets/demo-before.jpg";
import demoAfter from "@/assets/demo-after.jpg";
import { Sparkles, Ruler, AlertTriangle, CheckCircle2, ArrowRight, X, SlidersHorizontal } from "lucide-react";

const SIZES = ["S", "M", "L", "XL"] as const;
const UPSELLS = [
  { name: "Pleated Chino Trousers", price: "$78", tag: "Mix & Match" },
  { name: "Minimalist Leather Belt", price: "$42", tag: "Same Store" },
];

export function StorefrontLivePreviewSection() {
  const [size, setSize] = useState<(typeof SIZES)[number]>("M");
  const [tryOnOpen, setTryOnOpen] = useState(false);
  const [reveal, setReveal] = useState(72);

  return (
    <section className="bg-white py-20 lg:py-24 border-b border-[#E4E4E7]">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF4FF] px-3 py-1 text-[11.5px] font-semibold text-[#155EEF] mb-3">
              Interactive Storefront Demo
            </span>
            <h2 className="text-[28px] sm:text-[36px] lg:text-[42px] font-bold leading-[1.14] tracking-[-0.025em] text-[#111111]">
              See Easibie in Action.
            </h2>
            <p className="mt-3 text-[16px] text-[#52525B]">
              Explore how Easibie looks inside a clothing store product page—complete with Smart
              Size Guard, Try-On button, Before &amp; After view, and Mix &amp; Match upsells.
            </p>
          </div>
          <Link
            to="/auth"
            search={{ mode: "signup" }}
            className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#155EEF] hover:underline shrink-0"
          >
            Build yours in minutes <ArrowRight size={15} />
          </Link>
        </div>

        {/* Simulated Merchant Product Page */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          className="rounded-2xl border border-[#E4E4E7] bg-[#F8FAFC] p-4 sm:p-8 shadow-sm"
        >
          <div className="rounded-xl border border-[#E4E4E7] bg-white overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#E4E4E7] bg-[#FAFAFA] text-[11.5px] text-[#71717A]">
              <span>sample-apparel-store.com / products / linen-overshirt</span>
              <span className="rounded bg-[#EEF4FF] px-2 py-0.5 font-medium text-[#155EEF]">
                Demo Storefront
              </span>
            </div>

            <div className="p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
              {/* Product / Try-On Viewer */}
              <div className="relative rounded-xl overflow-hidden border border-[#E4E4E7] bg-[#0B1220] aspect-[4/3]">
                {!tryOnOpen ? (
                  <>
                    <img
                      src={demoBefore}
                      alt="Tailored Linen Overshirt storefront product image"
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    <span className="absolute top-3 left-3 rounded-md bg-black/65 px-2.5 py-1 text-[11px] font-medium text-white">
                      Product Page View
                    </span>
                  </>
                ) : (
                  <AnimatePresence>
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="relative w-full h-full"
                    >
                      <img src={demoBefore} alt="Original photo" className="w-full h-full object-cover" />
                      <img
                        src={demoAfter}
                        alt="AI Try-On preview"
                        className="absolute inset-0 w-full h-full object-cover"
                        style={{ clipPath: `inset(0 ${100 - reveal}% 0 0)` }}
                      />
                      <div className="absolute inset-y-0 w-0.5 bg-white" style={{ left: `${reveal}%` }} />
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                        <span className="rounded-md bg-[#155EEF] px-2.5 py-1 text-[11px] font-semibold text-white">
                          AI Photo Try-On · Before &amp; After
                        </span>
                        <button
                          type="button"
                          onClick={() => setTryOnOpen(false)}
                          aria-label="Close try-on preview"
                          className="w-7 h-7 rounded-full bg-black/70 text-white grid place-items-center"
                        >
                          <X size={14} />
                        </button>
                      </div>
                      <div className="absolute bottom-3 left-3 right-3 rounded-lg bg-black/70 backdrop-blur-sm px-3 py-2 flex items-center gap-2">
                        <SlidersHorizontal size={13} className="text-white shrink-0" />
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={reveal}
                          onChange={(e) => setReveal(Number(e.target.value))}
                          aria-label="Storefront preview before after slider"
                          className="w-full accent-[#38BDF8]"
                        />
                      </div>
                    </motion.div>
                  </AnimatePresence>
                )}
              </div>

              {/* Product Details & Easibie Widget */}
              <div className="space-y-5">
                <div>
                  <div className="text-[12px] font-medium text-[#71717A]">Men &amp; Unisex · Outerwear</div>
                  <div className="mt-1 flex items-baseline justify-between gap-4">
                    <h3 className="text-[24px] font-bold text-[#111111]">Tailored Linen Overshirt</h3>
                    <span className="text-[20px] font-bold text-[#111111]">$98.00</span>
                  </div>
                </div>

                {/* Size Selector + Size Guard */}
                <div>
                  <div className="flex items-center justify-between text-[12px] mb-2">
                    <span className="font-semibold text-[#111111]">Select Size</span>
                    <span className="inline-flex items-center gap-1 text-[#155EEF] font-medium">
                      <Ruler size={12} /> Smart Size: Recommended M
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {SIZES.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSize(s)}
                        className={`py-2 rounded-lg text-sm font-semibold border transition ${
                          size === s
                            ? "border-[#111111] bg-[#111111] text-white"
                            : "border-[#E4E4E7] bg-white text-[#111111] hover:bg-[#FAFAFA]"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                  {size === "S" ? (
                    <div className="mt-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[12px] text-amber-900 flex items-center gap-2">
                      <AlertTriangle size={14} className="text-amber-600 shrink-0" />
                      <span>Size Guard: Size S may feel snug. Size M aligns closer to your sample profile.</span>
                    </div>
                  ) : (
                    <div className="mt-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-[12px] text-emerald-900 flex items-center gap-2">
                      <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                      <span>Size {size} looks compatible with the sample fit chart.</span>
                    </div>
                  )}
                </div>

                {/* Easibie Try-On Button */}
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={() => setTryOnOpen(true)}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#155EEF] hover:bg-[#1149C7] text-white font-semibold text-[14px] py-3 px-5 transition-colors shadow-sm"
                  >
                    <Sparkles size={16} /> {tryOnOpen ? "Viewing AI Try-On" : "Try On Virtually"}
                  </button>
                  <Link
                    to="/auth"
                    search={{ mode: "signup" }}
                    className="inline-flex items-center justify-center rounded-lg border border-[#E4E4E7] bg-white hover:bg-[#FAFAFA] text-[#111111] font-medium text-[14px] py-3 px-5 transition-colors"
                  >
                    Add to Store
                  </Link>
                </div>

                {/* Same-Store Matching Recommendations */}
                <div className="pt-4 border-t border-[#E4E4E7]">
                  <div className="text-[12px] font-semibold text-[#111111] mb-2.5">
                    Complete the Look (Same-Store Recommendations)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {UPSELLS.map((u) => (
                      <div
                        key={u.name}
                        className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-3 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-[12.5px] font-semibold text-[#111111] truncate">{u.name}</div>
                          <div className="text-[11px] text-[#71717A]">{u.tag}</div>
                        </div>
                        <span className="text-[12px] font-semibold text-[#155EEF]">{u.price}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
