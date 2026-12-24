import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { PageHeader, SectionCard } from "@/components/dashboard/SaasPrimitives";
import { getCreditWalletOverviewFn } from "@/lib/credits.functions";
import { executeUtilityToolFn, type ToolResultMap } from "@/lib/tools.functions";
import {
  Calculator,
  Coins,
  Percent,
  Ruler,
  Sparkles,
  Tag,
  TrendingUp,
  Truck,
  AlertCircle,
  ArrowRight,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard/tools")({
  component: UtilityToolsPage,
});

type ToolId =
  | "profit_calculator"
  | "roas_calculator"
  | "shipping_calculator"
  | "discount_calculator"
  | "pricing_calculator"
  | "size_converter"
  | "product_title_generator"
  | "product_description_generator";

const TOOLS: Array<{
  id: ToolId;
  name: string;
  desc: string;
  cost: number;
  icon: typeof Calculator;
}> = [
  { id: "profit_calculator", name: "Profit Calculator", desc: "Net profit, margin %, and ROI per order.", cost: 1, icon: Calculator },
  { id: "roas_calculator", name: "ROAS Calculator", desc: "Break-even ROAS and ad profitability.", cost: 1, icon: TrendingUp },
  { id: "shipping_calculator", name: "Shipping Calculator", desc: "Estimate shipping cost by weight and zone.", cost: 1, icon: Truck },
  { id: "discount_calculator", name: "Discount Calculator", desc: "Sale price and post-discount margin.", cost: 1, icon: Percent },
  { id: "pricing_calculator", name: "Product Pricing Calculator", desc: "Target margin & charm price recommender.", cost: 1, icon: Tag },
  { id: "size_converter", name: "Size Converter", desc: "Convert XS–XXL across US, UK, EU, and cm.", cost: 1, icon: Ruler },
  { id: "product_title_generator", name: "Product Title Generator", desc: "Generate clean storefront product titles.", cost: 1, icon: Sparkles },
  { id: "product_description_generator", name: "Product Description Generator", desc: "Write conversion-ready product copy.", cost: 1, icon: Sparkles },
];

function UtilityToolsPage() {
  const getOverview = useServerFn(getCreditWalletOverviewFn);
  const runToolFn = useServerFn(executeUtilityToolFn);

  const [activeTool, setActiveTool] = useState<ToolId>("profit_calculator");
  const [availableCredits, setAvailableCredits] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [outOfCreditsMsg, setOutOfCreditsMsg] = useState<string | null>(null);
  const [result, setResult] = useState<ToolResultMap | null>(null);

  // Inputs (editing inputs costs 0 credits)
  const [sellingPrice, setSellingPrice] = useState("79");
  const [unitCost, setUnitCost] = useState("24");
  const [shippingCost, setShippingCost] = useState("6");
  const [adCost, setAdCost] = useState("15");
  const [adRevenue, setAdRevenue] = useState("2400");
  const [adSpend, setAdSpend] = useState("600");
  const [grossMarginPct, setGrossMarginPct] = useState("55");
  const [weightKg, setWeightKg] = useState("0.6");
  const [discountPct, setDiscountPct] = useState("20");
  const [targetMarginPct, setTargetMarginPct] = useState("65");
  const [sizeInput, setSizeInput] = useState("M");
  const [productName, setProductName] = useState("Tailored Linen Overshirt");
  const [material, setMaterial] = useState("Organic Linen");
  const [highlights, setHighlights] = useState("relaxed drape, breathable weave, easy care");

  useEffect(() => {
    getOverview()
      .then((res) => setAvailableCredits(res.wallet.availableCredits))
      .catch(() => {});
  }, [getOverview]);

  const currentMeta = TOOLS.find((t) => t.id === activeTool)!;

  const handleRun = async () => {
    setBusy(true);
    setOutOfCreditsMsg(null);
    try {
      const payloadMap: Record<ToolId, Record<string, string | number | boolean>> = {
        profit_calculator: { sellingPrice, unitCost, shippingCost, adCost },
        roas_calculator: { adRevenue, adSpend, grossMarginPct },
        shipping_calculator: { weightKg },
        discount_calculator: { originalPrice: sellingPrice, discountPct, unitCost },
        pricing_calculator: { unitCost, targetMarginPct },
        size_converter: { size: sizeInput },
        product_title_generator: { productName, material },
        product_description_generator: { productName, material, highlights },
      };
      const res = await runToolFn({
        data: {
          featureId: activeTool,
          idempotencyKey: crypto.randomUUID(),
          payload: payloadMap[activeTool],
        },
      });
      if (!res.ok) {
        if (res.error === "insufficient_credits") {
          setAvailableCredits(res.availableCredits);
          setOutOfCreditsMsg(res.message || "You're out of credits. Upgrade your plan or purchase additional credits to continue.");
        } else {
          toast.error(res.message || "Tool execution failed");
        }
        return;
      }
      setAvailableCredits(res.availableCredits);
      setResult(res.result);
      toast.success(`${currentMeta.name} completed (-${res.creditsDeducted} credit)`);
    } catch (e: any) {
      toast.error(e?.message || "Could not run tool");
    } finally {
      setBusy(false);
    }
  };

  return (
    <DashboardShell title="Utility Tools">
      <PageHeader
        title="E-commerce Utility Tools"
        description="Run calculators and store copy tools using your universal credit wallet. Opening or editing inputs costs 0 credits."
        actions={
          <Link
            to="/dashboard/billing"
            className="inline-flex items-center gap-2 rounded-lg border border-[#E4E4E7] bg-white px-3.5 py-2 text-[12.5px] font-semibold text-[#09090B] hover:bg-[#FAFAFA]"
          >
            <Coins size={14} className="text-[#155EEF]" />
            <span>
              Available Credits: {availableCredits !== null ? availableCredits.toLocaleString() : "—"}
            </span>
          </Link>
        }
      />

      {outOfCreditsMsg && (
        <div className="mb-5 rounded-xl border border-amber-300 bg-amber-50 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-[13px] text-amber-950">
            <AlertCircle size={16} className="mt-0.5 text-amber-700 shrink-0" />
            <div>
              <div className="font-semibold">{outOfCreditsMsg}</div>
              <div className="text-[12px] text-amber-800 mt-0.5">
                Available Credits: {availableCredits ?? 0} · Required Credits: {currentMeta.cost}
              </div>
            </div>
          </div>
          <Link
            to="/dashboard/plans"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-[#1149C7]"
          >
            Upgrade Plan <ArrowRight size={13} />
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)] gap-5 items-start">
        {/* Tool Picker */}
        <div className="rounded-xl border border-[#E4E4E7] bg-white p-2 space-y-1">
          {TOOLS.map((tool) => {
            const Icon = tool.icon;
            const active = activeTool === tool.id;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => {
                  setActiveTool(tool.id);
                  setResult(null);
                  setOutOfCreditsMsg(null);
                }}
                className={`w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left transition-colors ${
                  active ? "bg-[#EEF4FF] text-[#155EEF]" : "text-[#09090B] hover:bg-[#FAFAFA]"
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon size={15} className="shrink-0" />
                  <span className="text-[13px] font-medium truncate">{tool.name}</span>
                </span>
                <span className="text-[11px] font-semibold text-[#71717A] shrink-0">
                  {tool.cost} cr
                </span>
              </button>
            );
          })}
        </div>

        {/* Tool Workspace */}
        <SectionCard
          title={currentMeta.name}
          description={`${currentMeta.desc} Deducts ${currentMeta.cost} credit only when executed.`}
        >
          <div className="space-y-4">
            {(activeTool === "profit_calculator" || activeTool === "discount_calculator" || activeTool === "pricing_calculator") && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeTool !== "pricing_calculator" && (
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-[#71717A] mb-1">
                      Selling / Original Price ($)
                    </label>
                    <input className="input-base" type="number" value={sellingPrice} onChange={(e) => setSellingPrice(e.target.value)} />
                  </div>
                )}
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#71717A] mb-1">
                    Unit Cost ($)
                  </label>
                  <input className="input-base" type="number" value={unitCost} onChange={(e) => setUnitCost(e.target.value)} />
                </div>
                {activeTool === "profit_calculator" && (
                  <>
                    <div>
                      <label className="block text-[11px] font-semibold uppercase text-[#71717A] mb-1">Shipping Cost ($)</label>
                      <input className="input-base" type="number" value={shippingCost} onChange={(e) => setShippingCost(e.target.value)} />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold uppercase text-[#71717A] mb-1">Ad Cost per Order ($)</label>
                      <input className="input-base" type="number" value={adCost} onChange={(e) => setAdCost(e.target.value)} />
                    </div>
                  </>
                )}
                {activeTool === "discount_calculator" && (
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-[#71717A] mb-1">Discount (%)</label>
                    <input className="input-base" type="number" value={discountPct} onChange={(e) => setDiscountPct(e.target.value)} />
                  </div>
                )}
                {activeTool === "pricing_calculator" && (
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-[#71717A] mb-1">Target Margin (%)</label>
                    <input className="input-base" type="number" value={targetMarginPct} onChange={(e) => setTargetMarginPct(e.target.value)} />
                  </div>
                )}
              </div>
            )}

            {activeTool === "roas_calculator" && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#71717A] mb-1">Ad Revenue ($)</label>
                  <input className="input-base" type="number" value={adRevenue} onChange={(e) => setAdRevenue(e.target.value)} />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#71717A] mb-1">Ad Spend ($)</label>
                  <input className="input-base" type="number" value={adSpend} onChange={(e) => setAdSpend(e.target.value)} />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#71717A] mb-1">Gross Margin (%)</label>
                  <input className="input-base" type="number" value={grossMarginPct} onChange={(e) => setGrossMarginPct(e.target.value)} />
                </div>
              </div>
            )}

            {activeTool === "shipping_calculator" && (
              <div className="max-w-xs">
                <label className="block text-[11px] font-semibold uppercase text-[#71717A] mb-1">Package Weight (kg)</label>
                <input className="input-base" type="number" step="0.1" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} />
              </div>
            )}

            {activeTool === "size_converter" && (
              <div className="max-w-xs">
                <label className="block text-[11px] font-semibold uppercase text-[#71717A] mb-1">Standard Size (XS–XXL)</label>
                <select className="input-base" value={sizeInput} onChange={(e) => setSizeInput(e.target.value)}>
                  {["XS", "S", "M", "L", "XL", "XXL"].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            )}

            {(activeTool === "product_title_generator" || activeTool === "product_description_generator") && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#71717A] mb-1">Product Name</label>
                  <input className="input-base" value={productName} onChange={(e) => setProductName(e.target.value)} />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#71717A] mb-1">Material</label>
                  <input className="input-base" value={material} onChange={(e) => setMaterial(e.target.value)} />
                </div>
                {activeTool === "product_description_generator" && (
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold uppercase text-[#71717A] mb-1">Key Highlights</label>
                    <input className="input-base" value={highlights} onChange={(e) => setHighlights(e.target.value)} />
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              disabled={busy}
              onClick={handleRun}
              className="rounded-lg bg-[#155EEF] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#1149C7] disabled:opacity-50"
            >
              {busy ? "Running…" : `Run ${currentMeta.name} (${currentMeta.cost} credit)`}
            </button>

            {result && (
              <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-4 space-y-2">
                <div className="text-[11.5px] font-semibold uppercase tracking-wider text-[#71717A]">
                  Result
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[13px]">
                  {Object.entries(result).map(([k, v]) => (
                    <div key={k} className="rounded-lg border border-[#E4E4E7] bg-white p-3">
                      <div className="text-[11px] text-[#71717A] capitalize">
                        {k.replace(/([A-Z])/g, " $1")}
                      </div>
                      <div className="font-semibold text-[#09090B] mt-0.5">
                        {Array.isArray(v) ? (
                          <ul className="list-disc pl-4 m-0 space-y-1">
                            {v.map((item, i) => (
                              <li key={i}>{String(item)}</li>
                            ))}
                          </ul>
                        ) : (
                          String(v)
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </SectionCard>
      </div>
    </DashboardShell>
  );
}
