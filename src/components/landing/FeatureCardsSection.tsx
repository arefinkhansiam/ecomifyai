import { useState } from "react";
import { motion } from "framer-motion";
import { DemoComparison } from "./DemoWidgets";
import demoBefore from "@/assets/demo-before.jpg";
import demoAfter from "@/assets/demo-after.jpg";
import {
  Camera,
  Video,
  SlidersHorizontal,
  Ruler,
  Layers,
  Sparkles,
  Share2,
  Star,
  AlertTriangle,
  CheckCircle2,
  QrCode,
} from "lucide-react";

const MIX_MATCH_ITEMS = [
  { id: "trousers", name: "Pleated Chino Trousers", price: "$78", match: "Matches Linen Overshirt" },
  { id: "loafers", name: "Suede Penny Loafers", price: "$145", match: "Same store catalog" },
  { id: "jacket", name: "Lightweight Field Jacket", price: "$135", match: "Complementary layer" },
];

export function FeatureCardsSection() {
  const [selectedSize, setSelectedSize] = useState<"S" | "M" | "L">("M");
  const [activeMix, setActiveMix] = useState(0);
  const [cardTemplate, setCardTemplate] = useState<"Editorial" | "Before & After">("Editorial");

  const sizeGuard =
    selectedSize === "S"
      ? {
          status: "warning",
          text: "Size S may feel tight around chest (97 cm vs 86–93 cm). Consider M.",
        }
      : selectedSize === "M"
        ? {
            status: "ok",
            text: "Recommended Size M · Regular Fit · Matches your saved profile.",
          }
        : {
            status: "alt",
            text: "Size L gives a looser, relaxed drape around shoulders & chest.",
          };

  return (
    <section id="features" className="bg-white py-20 lg:py-24">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF4FF] px-3 py-1 text-[11.5px] font-semibold text-[#155EEF] mb-3">
            Complete Clothing Try-On Suite
          </div>
          <h2 className="text-[28px] sm:text-[36px] lg:text-[42px] font-bold leading-[1.14] tracking-[-0.025em] text-[#111111]">
            Everything shoppers need to try, size, and complete the outfit.
          </h2>
          <p className="mt-4 text-[16px] text-[#52525B]">
            Eight connected capabilities built specifically for online apparel stores.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Feature 1: AI Photo Try-On */}
          <motion.article
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.4 }}
            className="rounded-xl border border-[#E4E4E7] bg-[#F8FAFC] p-6 flex flex-col justify-between"
          >
            <div className="mb-5 grid grid-cols-2 gap-2">
              <div className="relative rounded-lg overflow-hidden border border-[#E4E4E7] h-32">
                <img src={demoBefore} alt="Uploaded shopper photo" className="w-full h-full object-cover" loading="lazy" />
                <span className="absolute bottom-1.5 left-1.5 rounded bg-black/65 px-1.5 py-0.5 text-[10px] text-white">1. Upload</span>
              </div>
              <div className="relative rounded-lg overflow-hidden border border-[#155EEF]/40 h-32">
                <img src={demoAfter} alt="AI clothing try-on preview" className="w-full h-full object-cover" loading="lazy" />
                <span className="absolute bottom-1.5 left-1.5 rounded bg-[#155EEF] px-1.5 py-0.5 text-[10px] text-white">2. AI Result</span>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2 text-[#155EEF]">
                <Camera size={16} aria-hidden="true" />
                <span className="text-[12px] font-semibold">Feature 01</span>
              </div>
              <h3 className="mt-2 text-[18px] font-semibold text-[#111111]">AI Photo Try-On</h3>
              <p className="mt-2 text-[14px] leading-[1.55] text-[#52525B]">
                Customers upload a photo, select a garment, and preview how the clothing looks on
                them before adding to cart.
              </p>
            </div>
          </motion.article>

          {/* Feature 2: 2D Live Camera Try-On */}
          <motion.article
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.4, delay: 0.05 }}
            className="rounded-xl border border-[#E4E4E7] bg-[#F8FAFC] p-6 flex flex-col justify-between"
          >
            <div className="mb-5 relative rounded-lg overflow-hidden border border-[#E4E4E7] bg-[#0B1220] h-32">
              <img src={demoBefore} alt="2D live camera clothing overlay preview" className="w-full h-full object-cover opacity-80" loading="lazy" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-24 h-20 border-2 border-dashed border-[#38BDF8] rounded-md" />
              </div>
              <span className="absolute top-2 left-2 rounded bg-black/70 px-2 py-0.5 text-[10px] font-medium text-white">
                2D Camera Overlay (Not 3D AR)
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2 text-[#155EEF]">
                <Video size={16} aria-hidden="true" />
                <span className="text-[12px] font-semibold">Feature 02</span>
              </div>
              <h3 className="mt-2 text-[18px] font-semibold text-[#111111]">
                2D Live Camera Try-On
              </h3>
              <p className="mt-2 text-[14px] leading-[1.55] text-[#52525B]">
                Browser-based 2D camera preview aligned to shoulder and hip pose landmarks—fast,
                lightweight, and without 3D models.
              </p>
            </div>
          </motion.article>

          {/* Feature 3: Before & After */}
          <motion.article
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="rounded-xl border border-[#E4E4E7] bg-[#F8FAFC] p-6 flex flex-col justify-between"
          >
            <div className="mb-5">
              <DemoComparison compact />
            </div>
            <div>
              <div className="flex items-center gap-2 text-[#155EEF]">
                <SlidersHorizontal size={16} aria-hidden="true" />
                <span className="text-[12px] font-semibold">Feature 03</span>
              </div>
              <h3 className="mt-2 text-[18px] font-semibold text-[#111111]">
                Interactive Before &amp; After
              </h3>
              <p className="mt-2 text-[14px] leading-[1.55] text-[#52525B]">
                Drag-to-reveal slider, side-by-side view, and fullscreen toggle so shoppers can
                compare their original photo with the AI preview.
              </p>
            </div>
          </motion.article>

          {/* Feature 4: Smart Size & Size Guard */}
          <motion.article
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="rounded-xl border border-[#E4E4E7] bg-[#F8FAFC] p-6 flex flex-col justify-between"
          >
            <div className="mb-5 rounded-lg border border-[#E4E4E7] bg-white p-3.5 space-y-2.5">
              <div className="flex items-center justify-between text-[11px] text-[#71717A]">
                <span>175 cm · Chest 97 cm</span>
                <span className="font-semibold text-[#155EEF]">Sample Size Guard</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(["S", "M", "L"] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`rounded-md py-1.5 text-xs font-semibold border transition ${
                      selectedSize === sz
                        ? "border-[#155EEF] bg-[#EEF4FF] text-[#155EEF]"
                        : "border-[#E4E4E7] text-[#111111]"
                    }`}
                  >
                    Size {sz}
                  </button>
                ))}
              </div>
              <div
                className={`rounded-md p-2 text-[11px] flex items-start gap-1.5 ${
                  sizeGuard.status === "warning"
                    ? "bg-amber-50 text-amber-900 border border-amber-200"
                    : "bg-emerald-50 text-emerald-900 border border-emerald-200"
                }`}
              >
                {sizeGuard.status === "warning" ? (
                  <AlertTriangle size={13} className="shrink-0 mt-0.5 text-amber-600" />
                ) : (
                  <CheckCircle2 size={13} className="shrink-0 mt-0.5 text-emerald-600" />
                )}
                <span>{sizeGuard.text}</span>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2 text-[#155EEF]">
                <Ruler size={16} aria-hidden="true" />
                <span className="text-[12px] font-semibold">Feature 04</span>
              </div>
              <h3 className="mt-2 text-[18px] font-semibold text-[#111111]">
                Smart Size &amp; Size Guard
              </h3>
              <p className="mt-2 text-[14px] leading-[1.55] text-[#52525B]">
                Product-specific size charts calculate recommended size, fit prediction, and
                real-time size warnings—with merchant-customizable ranges.
              </p>
            </div>
          </motion.article>

          {/* Feature 5 & 6: AI Mix & Match + Same-Store Upselling */}
          <motion.article
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="rounded-xl border border-[#E4E4E7] bg-[#F8FAFC] p-6 flex flex-col justify-between"
          >
            <div className="mb-5 rounded-lg border border-[#E4E4E7] bg-white p-3.5 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-semibold text-[#111111]">
                <span>Complete Your Look</span>
                <span className="text-[#155EEF]">Same-Store Only</span>
              </div>
              {MIX_MATCH_ITEMS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveMix(idx)}
                  className={`w-full rounded-md border px-2.5 py-2 text-left flex items-center justify-between gap-2 transition ${
                    activeMix === idx
                      ? "border-[#155EEF] bg-[#EEF4FF]/60"
                      : "border-[#E4E4E7] hover:bg-[#FAFAFA]"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-[12px] font-semibold text-[#111111] truncate">{item.name}</div>
                    <div className="text-[10.5px] text-[#71717A]">{item.match}</div>
                  </div>
                  <span className="text-[11.5px] font-semibold text-[#155EEF] shrink-0">{item.price}</span>
                </button>
              ))}
            </div>
            <div>
              <div className="flex items-center gap-2 text-[#155EEF]">
                <Layers size={16} aria-hidden="true" />
                <span className="text-[12px] font-semibold">Features 05 &amp; 06</span>
              </div>
              <h3 className="mt-2 text-[18px] font-semibold text-[#111111]">
                AI Mix &amp; Match &amp; Upselling
              </h3>
              <p className="mt-2 text-[14px] leading-[1.55] text-[#52525B]">
                Suggest matching trousers, outerwear, and accessories strictly from your own store
                catalog—manual, AI-assisted, or hybrid.
              </p>
            </div>
          </motion.article>

          {/* Feature 7 & 8: Shareable Try-On Cards & Customer Reviews */}
          <motion.article
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.4, delay: 0.25 }}
            className="rounded-xl border border-[#E4E4E7] bg-[#F8FAFC] p-6 flex flex-col justify-between"
          >
            <div className="mb-5 rounded-lg border border-[#E4E4E7] bg-white p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  {(["Editorial", "Before & After"] as const).map((tpl) => (
                    <button
                      key={tpl}
                      type="button"
                      onClick={() => setCardTemplate(tpl)}
                      className={`px-2 py-0.5 rounded text-[10.5px] font-medium ${
                        cardTemplate === tpl ? "bg-[#111111] text-white" : "bg-[#F4F4F5] text-[#52525B]"
                      }`}
                    >
                      {tpl}
                    </button>
                  ))}
                </div>
                <QrCode size={15} className="text-[#155EEF]" />
              </div>
              <div className="flex items-center gap-3 rounded-md bg-[#FAFAFA] border border-[#E4E4E7] p-2">
                <img src={demoAfter} alt="Shareable card sample" className="w-12 h-14 rounded object-cover shrink-0" loading="lazy" />
                <div className="min-w-0">
                  <div className="flex items-center gap-0.5 text-amber-500">
                    <Star size={11} fill="currentColor" /><Star size={11} fill="currentColor" /><Star size={11} fill="currentColor" /><Star size={11} fill="currentColor" /><Star size={11} fill="currentColor" />
                    <span className="ml-1 text-[10px] text-[#71717A]">Sample review</span>
                  </div>
                  <div className="text-[11.5px] font-semibold text-[#111111] mt-0.5 truncate">
                    “True to size M, clean drape.”
                  </div>
                  <div className="text-[10px] text-[#71717A]">Opt-in card + moderated review</div>
                </div>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2 text-[#155EEF]">
                <Share2 size={16} aria-hidden="true" />
                <span className="text-[12px] font-semibold">Features 07 &amp; 08</span>
              </div>
              <h3 className="mt-2 text-[18px] font-semibold text-[#111111]">
                Shareable Cards &amp; Fit Reviews
              </h3>
              <p className="mt-2 text-[14px] leading-[1.55] text-[#52525B]">
                Opt-in shareable fashion cards with QR codes plus merchant-moderated customer
                reviews and fit feedback.
              </p>
            </div>
          </motion.article>
        </div>
      </div>
    </section>
  );
}
