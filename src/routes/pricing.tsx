import { createFileRoute } from "@tanstack/react-router";
import { Check, Sparkles, ShieldCheck } from "lucide-react";
import { MarketingShell } from "@/components/MarketingShell";
import { PricingCards } from "@/components/PricingCards";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Easibie Pricing — Free, Starter, Growth, Scale" },
      { name: "description", content: "Simple plans with one universal credit wallet. Start free and upgrade when you scale." },
    ],
  }),
  component: PricingPage,
});

const COMPARE = [
  { label: "Monthly credits", free: "10", pro: "1,000" },
  { label: "Active product limit", free: "5", pro: "200" },
  { label: "AI Photo Try-On", free: true, pro: true },
  { label: "E-commerce Utility Tools", free: true, pro: true },
  { label: "Custom storefront branding", free: false, pro: true },
  { label: "Shopify integration", free: false, pro: true },
  { label: "Advanced analytics & recommendations", free: false, pro: true },
  { label: "Priority support", free: false, pro: true },
] as const;

function PricingPage() {
  return (
    <MarketingShell>
      {/* HERO */}
      <section className="px-4 pt-6">
        <div className="mx-auto max-w-6xl card-soft px-6 md:px-14 pt-20 pb-14 text-center relative overflow-hidden">
          <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full opacity-40 blob" style={{ background: "radial-gradient(circle, #C7BEEB, transparent 70%)" }} />
          <div className="absolute -bottom-32 -right-24 w-96 h-96 rounded-full opacity-40 blob" style={{ background: "radial-gradient(circle, #A99BF0, transparent 70%)" }} />
          <div className="relative">
            <span className="pill"><Sparkles size={12} /> Pay as you grow</span>
            <h1 className="mt-5 text-ink">Pick your <span className="italic">plan</span></h1>
            <p className="mt-6 text-[16px] text-[#6B6689] max-w-xl mx-auto">
              Choose a plan that fits your needs, offering flexibility and value to support your growth and success with Easibie.
            </p>
          </div>
        </div>
      </section>

      {/* PRICING GRID */}
      <section className="px-4 py-16">
        <PricingCards />
      </section>

      {/* COMPARE */}
      <section className="px-4 pb-24">
        <div className="mx-auto max-w-4xl text-center mb-12">
          <span className="pill">Compare</span>
          <h2 className="mt-5 text-ink">Unlock full <span className="italic">try-on capabilities</span></h2>
        </div>
        <div className="mx-auto max-w-4xl card-soft p-8">
          <div className="grid grid-cols-[1.6fr_1fr_1fr] text-sm">
            <div className="text-[11px] text-[#8A83AB] font-bold uppercase tracking-wider py-4">What you'll get</div>
            <div className="text-center text-[12px] font-bold text-[#6B6689] py-4">Free</div>
            <div className="text-center text-[12px] font-bold text-white py-3 bg-[#1F1747] rounded-t-2xl">Scale</div>
            {COMPARE.map((row, i) => (
              <div key={row.label} className="contents">
                <div className="py-4 text-[13px] text-[#4B4368] border-t border-[#E4DEF7]">{row.label}</div>
                <div className="py-4 text-center border-t border-[#E4DEF7] text-[#8A83AB]">
                  {typeof row.free === "boolean" ? (row.free ? <Check size={15} className="inline text-[#1F1747]" /> : "–") : row.free}
                </div>
                <div
                  className={`py-4 text-center bg-[#F3F0FE] border-l border-r border-[#1F1747] ${i === COMPARE.length - 1 ? "rounded-b-2xl border-b" : ""}`}
                  style={{ color: "#1F1747", fontWeight: 600 }}
                >
                  {typeof row.pro === "boolean" ? (row.pro ? <Check size={15} className="inline" /> : "–") : row.pro}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-8 flex items-center justify-center gap-2 text-[12px] text-[#8A83AB]">
            <ShieldCheck size={14} /> 7-day free trial · cancel anytime
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="px-4 pb-24">
        <div className="mx-auto max-w-4xl text-center mb-10">
          <span className="pill">FAQ</span>
          <h2 className="mt-5 text-ink">Frequently asked <span className="italic">questions</span></h2>
        </div>
        <div className="mx-auto max-w-3xl space-y-3">
          {[
            { q: "How does the free trial work?", a: "Paid plans start with a 7-day trial period. You can switch back to the Free plan anytime from Billing." },
            { q: "Can I change my plan later?", a: "Yes. Upgrade or downgrade anytime from your dashboard Billing page." },
            { q: "How many products and credits do I get?", a: "Free includes 10 credits & 5 products, Starter includes 250 credits & 10 products, Growth includes 500 credits & 50 products, and Scale includes 1,000 credits & 200 products." },
            { q: "Will the try-ons work on my store?", a: "Yes. Copy the one-line widget script or Shopify Liquid snippet from Embed & Share to add it to your product pages." },
            { q: "Is my shopper data safe?", a: "Shopper photos are processed to generate the requested try-on preview image." },
            { q: "How do I get support?", a: "Use the Contact support link in your dashboard or email support@easibie.app." },
          ].map((f) => (
            <details key={f.q} className="card-tile group px-6 py-4">
              <summary className="flex items-center justify-between cursor-pointer list-none text-ink font-semibold text-[14px]">
                {f.q}
                <span className="text-[#8A83AB] group-open:rotate-180 transition-transform">⌄</span>
              </summary>
              <p className="mt-3 text-[13px] text-[#6B6689] leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </MarketingShell>
  );
}
