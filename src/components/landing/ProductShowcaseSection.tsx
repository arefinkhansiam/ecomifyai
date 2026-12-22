import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, Box, Code2, BarChart3, Download, Share2 } from "lucide-react";
import { EasibieLogo } from "@/components/EasibieLogo";
import { DemoComparison, DemoChart, DemoButtonDesigner, DemoCopy } from "./DemoWidgets";
import demoAfter from "@/assets/demo-after.jpg";

type TabId = "tryon" | "products" | "integration" | "analytics";
const TABS: Array<{ id: TabId; label: string; icon: typeof Camera }> = [
  { id: "tryon", label: "Virtual Try-On", icon: Camera },
  { id: "products", label: "Product Management", icon: Box },
  { id: "integration", label: "Storefront Integration", icon: Code2 },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
];
const PRODUCTS = [
  { name: "Tailored Linen Overshirt", category: "Clothing (Top)" },
  { name: "Classic Acetate Frames", category: "Accessories" },
  { name: "Boucle Lounge Chair", category: "Furniture" },
];

export function ProductShowcaseSection() {
  const [activeTab, setActiveTab] = useState<TabId>("tryon");
  const [product, setProduct] = useState(PRODUCTS[0]);
  const [shareStatus, setShareStatus] = useState("");
  async function share() {
    try {
      const url = `${window.location.origin}/try-ar`;
      const nativeShare = typeof navigator.share === "function";
      if (nativeShare) await navigator.share({ title: "Explore Easibie", url });
      else await navigator.clipboard.writeText(url);
      setShareStatus(nativeShare ? "Share completed" : "Demo link copied");
    } catch (error) {
      setShareStatus(error instanceof DOMException && error.name === "AbortError" ? "Sharing cancelled" : "Sharing unavailable — open Explore Easibie to share the link.");
    }
  }
  return (
    <section id="showcase" className="bg-demo-wash py-20 lg:py-24">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-[28px] sm:text-[36px] lg:text-[42px] font-bold leading-[1.14] tracking-[-0.025em] text-foreground">Everything you need to make products more interactive.</h2>
          <p className="mt-4 text-[16px] text-muted-foreground">From product uploads to shopper experiences, manage your virtual product experience in one place.</p>
        </div>
        <div role="tablist" aria-label="Easibie platform capabilities" className="mt-10 flex flex-wrap justify-center gap-2.5">
          {TABS.map((tab, index) => {
            const Icon = tab.icon;
            return <button key={tab.id} type="button" role="tab" aria-selected={activeTab === tab.id} aria-controls={`panel-${tab.id}`} id={`tab-${tab.id}`} onClick={() => setActiveTab(tab.id)} onKeyDown={(event) => {
              if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
              event.preventDefault();
              const nextIndex = event.key === "Home" ? 0 : event.key === "End" ? TABS.length - 1 : (index + (event.key === "ArrowRight" ? 1 : -1) + TABS.length) % TABS.length;
              const next = TABS[nextIndex];
              if (next) { setActiveTab(next.id); document.getElementById(`tab-${next.id}`)?.focus(); }
            }} className={`min-h-11 inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${activeTab === tab.id ? "bg-demo-blue text-primary-foreground shadow-sm" : "bg-surface text-foreground border border-border"}`}><Icon size={16} aria-hidden="true" />{tab.label}</button>;
          })}
        </div>
        <motion.div initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} className="mt-8 overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
          <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3.5">
            <EasibieLogo size="xs" linkTo={null} textColor="text-foreground" />
            <span className="rounded-md bg-demo-wash px-2.5 py-1 text-[11px] text-muted-foreground">Interactive sample workspace</span>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr]">
            <aside className="hidden flex-col gap-1 border-r border-border bg-demo-wash p-4 lg:flex" aria-label="Sample workspace navigation">
              <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Workspace</div>
              {TABS.map((tab) => { const Icon = tab.icon; return <button key={tab.id} type="button" onClick={() => setActiveTab(tab.id)} aria-pressed={activeTab === tab.id} className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] font-medium ${activeTab === tab.id ? "bg-surface text-demo-blue" : "text-muted-foreground"}`}><Icon size={15} />{tab.label}</button>; })}
            </aside>
            <div className="min-h-[420px] min-w-0 p-5 sm:p-8">
              <AnimatePresence mode="wait">
                <motion.div key={activeTab} id={`panel-${activeTab}`} role="tabpanel" aria-labelledby={`tab-${activeTab}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
                  {activeTab === "tryon" && <div className="grid gap-5 md:grid-cols-[1.4fr_1fr]">
                    <div className="rounded-xl border border-border bg-demo-wash p-4"><h3 className="mb-3 text-sm font-semibold text-foreground">Photo Try-On Comparison</h3><DemoComparison /></div>
                    <div className="flex flex-col justify-between rounded-xl border border-border p-5">
                      <div><span className="rounded bg-demo-wash px-2 py-1 text-xs text-demo-blue">Fashion · Top</span><h3 className="mt-4 text-lg text-foreground">Linen Overshirt</h3><p className="mt-2 text-sm text-muted-foreground">Move the slider to compare the sample shopper photo with the sample generated result. This demo does not run AI or upload your photos.</p></div>
                      <div className="mt-5 space-y-3"><div className="flex flex-wrap gap-2"><a href={demoAfter} download="easibie-sample-tryon.jpg" className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-xs text-foreground"><Download size={14} />Save sample</a><button type="button" onClick={share} className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-xs text-foreground"><Share2 size={14} />Share demo</button></div><p role="status" className="m-0 text-xs text-muted-foreground">{shareStatus}</p><Link to="/try-ar" className="inline-flex rounded-lg bg-demo-blue px-4 py-2 text-sm text-primary-foreground">Explore Easibie</Link></div>
                    </div>
                  </div>}
                  {activeTab === "products" && <div className="space-y-5"><h3 className="text-base text-foreground">Catalog & Button Customisation</h3><p className="text-sm text-muted-foreground">Upload product photos, set category modes, and match storefront branding.</p><div className="grid gap-5 md:grid-cols-2"><div className="space-y-2">{PRODUCTS.map((item) => <button key={item.name} type="button" aria-pressed={product?.name === item.name} onClick={() => setProduct(item)} className={`w-full rounded-xl border p-4 text-left ${product?.name === item.name ? "border-demo-blue bg-demo-wash" : "border-border bg-surface"}`}><span className="block text-sm font-semibold text-foreground">{item.name}</span><span className="text-xs text-muted-foreground">{item.category} · Ready · Sample</span></button>)}<p role="status" className="text-xs text-muted-foreground">Selected: {product?.name}</p></div><DemoButtonDesigner /></div></div>}
                  {activeTab === "integration" && <div className="space-y-4"><h3 className="text-base text-foreground">Universal Storefront Script & Iframe</h3><p className="text-sm text-muted-foreground">Paste a single script tag on any product page to render your branded Try-On button.</p><DemoCopy /><Link to="/how-it-works" className="inline-flex text-sm font-medium text-demo-blue">See how integration works →</Link></div>}
                  {activeTab === "analytics" && <div className="space-y-5"><h3 className="text-base text-foreground">Try-On Funnel Overview</h3><div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{["Session Views", "Try-Ons Completed", "Likes & Feedback", "Device & Country"].map((label) => <div key={label} className="rounded-xl border border-border bg-demo-wash p-3 text-xs text-muted-foreground">{label}<span className="mt-1 block font-medium text-demo-blue">Sample preview</span></div>)}</div><DemoChart /><p className="text-xs text-muted-foreground">Illustrative data only. Your real analytics appear in your merchant dashboard.</p></div>}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
