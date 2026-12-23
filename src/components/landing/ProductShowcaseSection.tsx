import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, Video, Code2, BarChart3, Download, Share2, Sparkles } from "lucide-react";
import { EasibieLogo } from "@/components/EasibieLogo";
import { DemoComparison, DemoChart, DemoCopy } from "./DemoWidgets";
import demoAfter from "@/assets/demo-after.jpg";
import demoBefore from "@/assets/demo-before.jpg";

type TabId = "photo" | "live2d" | "integration" | "analytics";

const TABS: Array<{ id: TabId; label: string; icon: typeof Camera }> = [
  { id: "photo", label: "AI Photo Try-On", icon: Camera },
  { id: "live2d", label: "2D Live Camera", icon: Video },
  { id: "integration", label: "Storefront Script", icon: Code2 },
  { id: "analytics", label: "Merchant Analytics", icon: BarChart3 },
];

const CLOTHING_SAMPLES = [
  { name: "Tailored Linen Overshirt", category: "Tops · Regular Fit", price: "$98" },
  { name: "Relaxed Wool Trench", category: "Outerwear · Tailored", price: "$210" },
  { name: "Merino Knit Crewneck", category: "Knitwear · Slim Fit", price: "$115" },
];

export function ProductShowcaseSection() {
  const [activeTab, setActiveTab] = useState<TabId>("photo");
  const [selectedGarment, setSelectedGarment] = useState(CLOTHING_SAMPLES[0]);
  const [shareStatus, setShareStatus] = useState("");

  async function share() {
    try {
      const url = `${window.location.origin}/try-ar`;
      const nativeShare = typeof navigator.share === "function";
      if (nativeShare) await navigator.share({ title: "Easibie Clothing Try-On Demo", url });
      else await navigator.clipboard.writeText(url);
      setShareStatus(nativeShare ? "Share completed" : "Demo link copied");
    } catch (error) {
      setShareStatus(
        error instanceof DOMException && error.name === "AbortError"
          ? "Sharing cancelled"
          : "Sharing unavailable — open Explore Demo to copy link.",
      );
    }
  }

  return (
    <section id="showcase" className="bg-[#F8FAFC] py-20 lg:py-24 border-y border-[#E4E4E7]">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF4FF] px-3 py-1 text-[11.5px] font-semibold text-[#155EEF] mb-3">
            <Sparkles size={12} /> Interactive Product Preview
          </div>
          <h2 className="text-[28px] sm:text-[36px] lg:text-[42px] font-bold leading-[1.14] tracking-[-0.025em] text-[#111111]">
            Two clothing try-on modes built for real stores.
          </h2>
          <p className="mt-4 text-[16px] text-[#52525B]">
            Switch between AI Photo Try-On, 2D Live Camera preview, storefront script embedding, and
            merchant engagement analytics.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Easibie clothing try-on capabilities"
          className="mt-10 flex flex-wrap justify-center gap-2.5"
        >
          {TABS.map((tab, index) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                aria-controls={`panel-${tab.id}`}
                id={`tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(event) => {
                  if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
                  event.preventDefault();
                  const nextIndex =
                    event.key === "Home"
                      ? 0
                      : event.key === "End"
                        ? TABS.length - 1
                        : (index + (event.key === "ArrowRight" ? 1 : -1) + TABS.length) %
                          TABS.length;
                  const next = TABS[nextIndex];
                  if (next) {
                    setActiveTab(next.id);
                    document.getElementById(`tab-${next.id}`)?.focus();
                  }
                }}
                className={`min-h-11 inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? "bg-[#155EEF] text-white shadow-sm"
                    : "bg-white text-[#111111] border border-[#E4E4E7] hover:bg-[#FAFAFA]"
                }`}
              >
                <Icon size={16} aria-hidden="true" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          className="mt-8 overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white shadow-sm"
        >
          <div className="flex items-center justify-between gap-3 border-b border-[#E4E4E7] px-5 py-3.5 bg-[#FAFAFA]">
            <EasibieLogo size="xs" linkTo={null} textColor="text-[#111111]" />
            <span className="rounded-md bg-[#EEF4FF] px-2.5 py-1 text-[11px] font-medium text-[#155EEF]">
              Interactive Product Preview · Sample Assets
            </span>
          </div>

          <div className="p-5 sm:p-8 min-h-[420px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                id={`panel-${activeTab}`}
                role="tabpanel"
                aria-labelledby={`tab-${activeTab}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
              >
                {activeTab === "photo" && (
                  <div className="grid gap-6 md:grid-cols-[1.3fr_1fr] items-start">
                    <div className="rounded-xl border border-[#E4E4E7] bg-[#F8FAFC] p-4">
                      <h3 className="mb-3 text-sm font-semibold text-[#111111]">
                        AI Photo Try-On · Before &amp; After Slider
                      </h3>
                      <DemoComparison />
                    </div>
                    <div className="flex flex-col justify-between rounded-xl border border-[#E4E4E7] p-5 space-y-4">
                      <div>
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A] mb-2">
                          Choose sample garment
                        </div>
                        <div className="space-y-2">
                          {CLOTHING_SAMPLES.map((item) => (
                            <button
                              key={item.name}
                              type="button"
                              onClick={() => setSelectedGarment(item)}
                              className={`w-full rounded-lg border p-3 text-left transition ${
                                selectedGarment.name === item.name
                                  ? "border-[#155EEF] bg-[#EEF4FF]/60"
                                  : "border-[#E4E4E7] hover:bg-[#FAFAFA]"
                              }`}
                            >
                              <div className="flex items-center justify-between text-[13px] font-semibold text-[#111111]">
                                <span>{item.name}</span>
                                <span>{item.price}</span>
                              </div>
                              <div className="text-[11px] text-[#71717A] mt-0.5">{item.category}</div>
                            </button>
                          ))}
                        </div>
                        <p className="mt-3 text-xs text-[#52525B]">
                          Illustrative preview using sample assets. In your store, shoppers upload
                          their own photo and AI compositing generates the fitting preview.
                        </p>
                      </div>
                      <div className="space-y-2.5 pt-2 border-t border-[#E4E4E7]">
                        <div className="flex flex-wrap gap-2">
                          <a
                            href={demoAfter}
                            download="easibie-sample-tryon.jpg"
                            className="inline-flex items-center gap-1 rounded-lg border border-[#E4E4E7] px-3 py-2 text-xs font-medium text-[#111111] hover:bg-[#FAFAFA]"
                          >
                            <Download size={14} /> Save sample
                          </a>
                          <button
                            type="button"
                            onClick={share}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#E4E4E7] px-3 py-2 text-xs font-medium text-[#111111] hover:bg-[#FAFAFA]"
                          >
                            <Share2 size={14} /> Share demo
                          </button>
                        </div>
                        {shareStatus && (
                          <p role="status" className="m-0 text-xs text-[#52525B]">
                            {shareStatus}
                          </p>
                        )}
                        <Link
                          to="/auth"
                          search={{ mode: "signup" }}
                          className="inline-flex rounded-lg bg-[#155EEF] hover:bg-[#1149C7] px-4 py-2 text-sm font-medium text-white"
                        >
                          Try with your own products →
                        </Link>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "live2d" && (
                  <div className="grid gap-6 md:grid-cols-2 items-center">
                    <div className="relative rounded-xl overflow-hidden border border-[#E4E4E7] bg-[#0B1220] h-[320px]">
                      <img
                        src={demoBefore}
                        alt="2D live camera shoulder and torso alignment sample"
                        className="w-full h-full object-cover opacity-85"
                      />
                      <svg
                        viewBox="0 0 320 320"
                        className="absolute inset-0 w-full h-full pointer-events-none"
                        aria-hidden="true"
                      >
                        <line x1="98" y1="95" x2="222" y2="95" stroke="#38BDF8" strokeWidth="2" strokeDasharray="4 4" />
                        <line x1="98" y1="95" x2="108" y2="225" stroke="#38BDF8" strokeWidth="2" strokeDasharray="4 4" />
                        <line x1="222" y1="95" x2="212" y2="225" stroke="#38BDF8" strokeWidth="2" strokeDasharray="4 4" />
                        <line x1="108" y1="225" x2="212" y2="225" stroke="#38BDF8" strokeWidth="2" strokeDasharray="4 4" />
                        <circle cx="98" cy="95" r="5" fill="#155EEF" stroke="#fff" strokeWidth="2" />
                        <circle cx="222" cy="95" r="5" fill="#155EEF" stroke="#fff" strokeWidth="2" />
                        <circle cx="108" cy="225" r="5" fill="#155EEF" stroke="#fff" strokeWidth="2" />
                        <circle cx="212" cy="225" r="5" fill="#155EEF" stroke="#fff" strokeWidth="2" />
                      </svg>
                      <span className="absolute top-3 left-3 rounded-md bg-black/70 px-2.5 py-1 text-[11px] font-medium text-white">
                        2D Camera Pose Anchors · Not 3D AR
                      </span>
                    </div>
                    <div className="space-y-4">
                      <span className="rounded-md bg-[#EEF4FF] px-2.5 py-1 text-xs font-semibold text-[#155EEF]">
                        Browser-Based 2D Live Camera
                      </span>
                      <h3 className="text-xl font-bold text-[#111111]">
                        Real-time 2D garment overlay in the browser
                      </h3>
                      <p className="text-sm leading-relaxed text-[#52525B]">
                        Customers open their device camera to preview transparent clothing overlays
                        aligned to shoulder and hip landmarks in real time. No app install or 3D
                        modeling required.
                      </p>
                      <ul className="space-y-2 text-sm text-[#111111]">
                        <li>• Automatic 2D background cutout from standard product photos</li>
                        <li>• 4-point shoulder &amp; hip anchor calibration in dashboard</li>
                        <li>• Runs locally in the browser with privacy-conscious camera handling</li>
                      </ul>
                    </div>
                  </div>
                )}

                {activeTab === "integration" && (
                  <div className="space-y-4 max-w-2xl mx-auto">
                    <h3 className="text-lg font-semibold text-[#111111]">
                      Universal Storefront Script &amp; Shopify Liquid
                    </h3>
                    <p className="text-sm text-[#52525B]">
                      Paste a single script tag on any clothing product page to render your branded
                      Try-On button, Smart Size drawer, and Mix &amp; Match recommendations.
                    </p>
                    <DemoCopy />
                    <Link
                      to="/how-it-works"
                      className="inline-flex text-sm font-medium text-[#155EEF] hover:underline"
                    >
                      See how integration works →
                    </Link>
                  </div>
                )}

                {activeTab === "analytics" && (
                  <div className="space-y-5">
                    <h3 className="text-lg font-semibold text-[#111111]">
                      Try-On &amp; Commerce Funnel Overview
                    </h3>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {[
                        "Try-On Engagement",
                        "Smart Size Usage",
                        "Upsell & Mix-Match Clicks",
                        "Share Cards & Reviews",
                      ].map((label) => (
                        <div
                          key={label}
                          className="rounded-xl border border-[#E4E4E7] bg-[#F8FAFC] p-3 text-xs text-[#52525B]"
                        >
                          {label}
                          <span className="mt-1 block font-medium text-[#155EEF]">
                            Illustrative demo
                          </span>
                        </div>
                      ))}
                    </div>
                    <DemoChart />
                    <p className="text-xs text-[#71717A]">
                      Illustrative demo data only. Real session, Smart Size, and upsell click
                      metrics appear in your merchant dashboard.
                    </p>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
