import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Camera,
  Box,
  Code2,
  BarChart3,
  CheckCircle2,
  QrCode,
  Upload,
  Sliders,
  Download,
  Share2,
} from "lucide-react";
import demoBefore from "@/assets/demo-before.jpg";
import demoAfter from "@/assets/demo-after.jpg";
import { EasibieLogo } from "@/components/EasibieLogo";

type TabId = "tryon" | "products" | "integration" | "analytics";

const TABS: Array<{ id: TabId; label: string; icon: typeof Camera }> = [
  { id: "tryon", label: "Virtual Try-On", icon: Camera },
  { id: "products", label: "Product Management", icon: Box },
  { id: "integration", label: "Storefront Integration", icon: Code2 },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
];

export function ProductShowcaseSection() {
  const [activeTab, setActiveTab] = useState<TabId>("tryon");

  return (
    <section id="showcase" className="bg-[#F6F7F9] py-20 lg:py-24">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-[28px] sm:text-[36px] lg:text-[42px] font-bold leading-[1.14] tracking-[-0.025em] text-[#111111]">
            Everything you need to make products more interactive.
          </h2>
          <p className="mt-4 text-[16px] text-[#595959]">
            From product uploads to shopper experiences, manage your virtual product experience in
            one place.
          </p>
        </div>

        {/* Horizontal feature tab bar */}
        <div
          role="tablist"
          aria-label="Easibie platform capabilities"
          className="mt-10 flex flex-wrap items-center justify-center gap-2.5"
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={`panel-${tab.id}`}
                id={`tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[44px] inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-[14px] font-medium transition-colors ${
                  active
                    ? "bg-[#155EEF] text-white shadow-sm"
                    : "bg-white text-[#111111] border border-[#E8EBF0] hover:border-[#155EEF]"
                }`}
              >
                <Icon size={16} aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Large SaaS application preview frame */}
        <div className="mt-8 rounded-2xl bg-white border border-[#E8EBF0] shadow-[0_24px_60px_-28px_rgba(17,17,17,0.12)] overflow-hidden">
          {/* App top bar */}
          <div className="px-5 py-3.5 border-b border-[#E8EBF0] flex items-center justify-between gap-4 bg-white">
            <div className="flex items-center gap-3">
              <EasibieLogo size="xs" linkTo={null} textColor="text-[#111111]" />
              <span className="text-[12px] text-[#595959] hidden sm:inline">
                / Studio Preview
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-medium text-[#595959] bg-[#F6F7F9] border border-[#E8EBF0] rounded-md px-2.5 py-1">
                Sample workspace
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr]">
            {/* App sidebar */}
            <aside className="hidden lg:flex flex-col border-r border-[#E8EBF0] bg-[#FAFBFD] p-4 gap-1">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#595959] px-2.5 py-1.5">
                Workspace
              </div>
              {TABS.map((tab) => {
                const active = activeTab === tab.id;
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium text-left transition-colors ${
                      active
                        ? "bg-[#EEF4FF] text-[#155EEF]"
                        : "text-[#595959] hover:bg-white hover:text-[#111111]"
                    }`}
                  >
                    <Icon size={15} aria-hidden="true" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </aside>

            {/* Tab panel content */}
            <div className="p-5 sm:p-8 min-h-[380px]">
              <AnimatePresence mode="wait">
                {activeTab === "tryon" && (
                  <motion.div
                    key="tryon"
                    id="panel-tryon"
                    role="tabpanel"
                    aria-labelledby="tab-tryon"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch"
                  >
                    <div className="rounded-xl border border-[#E8EBF0] bg-[#F6F7F9] p-4 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-[12px] font-semibold text-[#111111]">
                            1. Product Reference
                          </span>
                          <span className="text-[11px] font-medium text-[#155EEF] bg-[#EEF4FF] px-2 py-0.5 rounded">
                            Fashion · Top
                          </span>
                        </div>
                        <img
                          src={demoBefore}
                          alt="Merchant product reference photo"
                          width={320}
                          height={280}
                          className="mt-3 w-full h-44 object-cover rounded-lg border border-[#E8EBF0] bg-white"
                        />
                      </div>
                      <div className="mt-3 text-[12px] text-[#595959]">
                        Up to 5 angles supported per SKU
                      </div>
                    </div>

                    <div className="rounded-xl border border-[#E8EBF0] bg-[#F6F7F9] p-4 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-[12px] font-semibold text-[#111111]">
                            2. Shopper Photo
                          </span>
                          <span className="text-[11px] font-medium text-[#595959] bg-white border border-[#E8EBF0] px-2 py-0.5 rounded">
                            Camera or Upload
                          </span>
                        </div>
                        <div className="mt-3 h-44 rounded-lg border border-dashed border-[#CBD5E1] bg-white flex flex-col items-center justify-center p-4 text-center">
                          <Upload size={22} className="text-[#155EEF]" aria-hidden="true" />
                          <div className="mt-2 text-[13px] font-medium text-[#111111]">
                            JPG, PNG, or WebP
                          </div>
                          <div className="mt-1 text-[11px] text-[#595959]">
                            Captured in browser without an app
                          </div>
                        </div>
                      </div>
                      <div className="mt-3 flex items-center gap-1.5 text-[12px] text-[#155EEF] font-medium">
                        <CheckCircle2 size={14} aria-hidden="true" />
                        <span>AI compositing status: Ready</span>
                      </div>
                    </div>

                    <div className="rounded-xl border border-[#E8EBF0] bg-white p-4 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-[12px] font-semibold text-[#111111]">
                            3. Generated Result
                          </span>
                          <span className="text-[11px] font-semibold text-[#155EEF]">
                            Preview
                          </span>
                        </div>
                        <img
                          src={demoAfter}
                          alt="Generated AI try-on result"
                          width={320}
                          height={280}
                          className="mt-3 w-full h-44 object-cover rounded-lg border border-[#E8EBF0]"
                        />
                      </div>
                      <div className="mt-3 flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-md border border-[#E8EBF0] px-2.5 py-1.5 text-[11px] font-medium text-[#111111]">
                          <Download size={12} aria-hidden="true" /> Save
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-md border border-[#E8EBF0] px-2.5 py-1.5 text-[11px] font-medium text-[#111111]">
                          <Share2 size={12} aria-hidden="true" /> Share
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === "products" && (
                  <motion.div
                    key="products"
                    id="panel-products"
                    role="tabpanel"
                    aria-labelledby="tab-products"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-[16px] font-semibold text-[#111111]">
                          Catalog & Button Customisation
                        </h3>
                        <p className="text-[13px] text-[#595959] mt-0.5">
                          Upload product photos, set category modes, and match storefront branding.
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] text-white px-3 py-1.5 text-[12px] font-medium">
                        <Sliders size={13} aria-hidden="true" /> Customise Button
                      </span>
                    </div>

                    <div className="overflow-x-auto rounded-xl border border-[#E8EBF0]">
                      <table className="w-full text-left text-[13px]">
                        <thead className="bg-[#F6F7F9] text-[#595959] text-[12px]">
                          <tr>
                            <th className="py-2.5 px-4 font-medium">Product</th>
                            <th className="py-2.5 px-4 font-medium">Category</th>
                            <th className="py-2.5 px-4 font-medium">Status</th>
                            <th className="py-2.5 px-4 font-medium">Output</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E8EBF0]">
                          {[
                            { name: "Tailored Linen Overshirt", cat: "Clothing (Top)", status: "Ready", out: "Link + QR + Widget" },
                            { name: "Classic Acetate Frames", cat: "Accessories", status: "Ready", out: "Link + QR + Widget" },
                            { name: "Boucle Lounge Chair", cat: "Furniture", status: "Ready", out: "Link + QR + Widget" },
                          ].map((row) => (
                            <tr key={row.name} className="bg-white">
                              <td className="py-3 px-4 font-medium text-[#111111]">{row.name}</td>
                              <td className="py-3 px-4 text-[#595959]">{row.cat}</td>
                              <td className="py-3 px-4">
                                <span className="inline-flex items-center rounded bg-[#EEF4FF] px-2 py-0.5 text-[11px] font-semibold text-[#155EEF]">
                                  {row.status}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-[#595959]">{row.out}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </motion.div>
                )}

                {activeTab === "integration" && (
                  <motion.div
                    key="integration"
                    id="panel-integration"
                    role="tabpanel"
                    aria-labelledby="tab-integration"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="grid grid-cols-1 md:grid-cols-[1.3fr_0.7fr] gap-5"
                  >
                    <div className="rounded-xl border border-[#E8EBF0] bg-[#F6F7F9] p-5">
                      <h3 className="text-[15px] font-semibold text-[#111111]">
                        Universal Storefront Script & Iframe
                      </h3>
                      <p className="text-[13px] text-[#595959] mt-1">
                        Paste a single script tag on any product page to render your branded Try-On
                        button.
                      </p>
                      <pre className="mt-4 rounded-lg bg-[#111111] text-[#E8EBF0] p-4 text-[12px] overflow-x-auto leading-relaxed">
{`<script
  src="https://your-domain/widget.js"
  data-product-id="PRODUCT_ID"
  async
></script>`}
                      </pre>
                    </div>
                    <div className="rounded-xl border border-[#E8EBF0] bg-white p-5 flex flex-col items-center justify-center text-center">
                      <div className="w-16 h-16 rounded-xl bg-[#EEF4FF] text-[#155EEF] grid place-items-center">
                        <QrCode size={30} aria-hidden="true" />
                      </div>
                      <div className="mt-3 text-[14px] font-semibold text-[#111111]">
                        Direct Link & QR Code
                      </div>
                      <p className="mt-1 text-[12px] text-[#595959]">
                        Share scannable PNG QR codes for packaging inserts, lookbooks, or in-store
                        displays.
                      </p>
                    </div>
                  </motion.div>
                )}

                {activeTab === "analytics" && (
                  <motion.div
                    key="analytics"
                    id="panel-analytics"
                    role="tabpanel"
                    aria-labelledby="tab-analytics"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-5"
                  >
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {[
                        { label: "Session Views", val: "Tracked" },
                        { label: "Try-Ons Completed", val: "Logged" },
                        { label: "Likes & Feedback", val: "Collected" },
                        { label: "Device & Country", val: "Segmented" },
                      ].map((kpi) => (
                        <div
                          key={kpi.label}
                          className="rounded-xl border border-[#E8EBF0] bg-[#F6F7F9] p-4"
                        >
                          <div className="text-[11px] font-medium text-[#595959]">{kpi.label}</div>
                          <div className="mt-1 text-[18px] font-bold text-[#111111]">{kpi.val}</div>
                        </div>
                      ))}
                    </div>
                    <div className="rounded-xl border border-[#E8EBF0] bg-white p-5">
                      <div className="flex items-center justify-between text-[13px] font-semibold text-[#111111]">
                        <span>Try-On Funnel Overview</span>
                        <span className="text-[12px] font-normal text-[#595959]">
                          Views → Started → Completed → Liked / Shared
                        </span>
                      </div>
                      <div className="mt-4 space-y-2.5">
                        {[
                          { stage: "Widget Views", width: "100%" },
                          { stage: "Try-On Started", width: "74%" },
                          { stage: "Try-On Completed", width: "58%" },
                          { stage: "Saved or Shared", width: "34%" },
                        ].map((bar) => (
                          <div key={bar.stage} className="grid grid-cols-[140px_1fr] items-center gap-3">
                            <span className="text-[12px] text-[#595959]">{bar.stage}</span>
                            <div className="h-2.5 rounded-full bg-[#F6F7F9] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[#155EEF]"
                                style={{ width: bar.width }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
