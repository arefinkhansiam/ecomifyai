import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { ArLivePreview } from "@/components/ArLivePreview";
import { PageHeader, StatusBadge, SectionCard, EmptyState } from "@/components/dashboard/SaasPrimitives";
import { Monitor, Smartphone, Save, CheckCircle2, Copy, Check, Sparkles, Upload } from "lucide-react";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/dashboard/builder")({
  component: ExperienceBuilderPage,
});

function ExperienceBuilderPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState("");
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  // Builder state
  const [buttonLabel, setButtonLabel] = useState("Try On");
  const [buttonBg, setButtonBg] = useState("#155EEF");
  const [buttonText, setButtonText] = useState("#FFFFFF");
  const [buttonRadius, setButtonRadius] = useState(10);
  const [buttonSize, setButtonSize] = useState<"sm" | "md" | "lg">("md");
  const [useGradient, setUseGradient] = useState(false);
  const [gradientTo, setGradientTo] = useState("#0EA5E9");
  const [presentation, setPresentation] = useState<"fullscreen" | "popup" | "side_panel">("fullscreen");
  const [aiEnabled, setAiEnabled] = useState(true);
  const [liveEnabled, setLiveEnabled] = useState(true);
  const [instructions, setInstructions] = useState("Upload a clear front-facing photo or enable your camera.");
  const [isPublic, setIsPublic] = useState(true);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("ar_products")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        const list = data ?? [];
        setProducts(list);
        if (list.length > 0) setSelectedId(list[0].id);
        setLoading(false);
      });
  }, [user]);

  const selected = useMemo(() => products.find((p) => p.id === selectedId) ?? null, [products, selectedId]);

  useEffect(() => {
    if (!selected) return;
    const cust = selected.ar_customization || {};
    const meta = cust.ar_meta || {};
    setButtonLabel(selected.button_label || "Try On");
    setButtonBg(selected.button_bg_color || "#155EEF");
    setButtonText(selected.button_text_color || "#FFFFFF");
    setButtonRadius(selected.button_border_radius ?? 10);
    setButtonSize((selected.button_size as any) || "md");
    setUseGradient(Boolean(selected.use_gradient));
    setGradientTo(selected.gradient_to || "#0EA5E9");
    setPresentation(cust.presentation || "fullscreen");
    setAiEnabled(meta.ai_enabled !== false);
    setLiveEnabled(meta.live_enabled !== false);
    setInstructions(cust.customer_instructions || "Upload a clear front-facing photo or enable your camera.");
    setIsPublic(selected.is_public !== false);
  }, [selected]);

  const saveConfig = async (publish: boolean) => {
    if (!selected || !user) return;
    setSaving(true);
    try {
      const prevCust = selected.ar_customization || {};
      const prevMeta = prevCust.ar_meta || {};
      const { error } = await supabase
        .from("ar_products")
        .update({
          button_label: buttonLabel,
          button_bg_color: buttonBg,
          button_text_color: buttonText,
          button_border_radius: buttonRadius,
          button_size: buttonSize,
          use_gradient: useGradient,
          gradient_from: buttonBg,
          gradient_to: gradientTo,
          is_public: publish,
          ar_customization: {
            ...prevCust,
            presentation,
            customer_instructions: instructions,
            ar_meta: {
              ...prevMeta,
              ai_enabled: aiEnabled,
              live_enabled: liveEnabled,
            },
          },
        } as any)
        .eq("id", selected.id)
        .eq("user_id", user.id);

      if (error) throw error;
      setIsPublic(publish);
      toast.success(publish ? "Published to live storefront widget" : "Saved as draft");
      const { data } = await supabase.from("ar_products").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
      if (data) setProducts(data);
    } catch (e: any) {
      toast.error(e?.message || "Failed to save configuration");
    } finally {
      setSaving(false);
    }
  };

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const snippet = selected
    ? `<script src="${origin}/widget.js" data-product-id="${selected.id}" async></script>`
    : "";

  return (
    <DashboardShell title="Experience Builder">
      <PageHeader
        title="Experience Builder"
        description="Customize your storefront Try-On button, presentation layout, and customer instructions with live preview."
        actions={
          selected && (
            <>
              <button
                type="button"
                disabled={saving}
                onClick={() => saveConfig(false)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3.5 py-2 text-[12.5px] font-medium text-[#09090B] hover:bg-[#F4F4F5]"
              >
                <Save size={14} /> Save Draft
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => saveConfig(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-[#1149C7]"
              >
                <CheckCircle2 size={14} /> Publish Widget
              </button>
            </>
          )
        }
      />

      {loading ? (
        <div className="h-[520px] rounded-xl border border-[#E4E4E7] bg-white animate-pulse" />
      ) : !selected ? (
        <EmptyState
          icon={<Sparkles size={20} />}
          title="No products to customize"
          description="Upload a product first to customize its storefront widget experience."
          action={
            <Link to="/dashboard/upload" className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-4 py-2 text-[12.5px] font-semibold text-white">
              <Upload size={14} /> New Try-On
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left Panel: Customization Controls */}
          <div className="lg:col-span-4 space-y-4">
            <SectionCard title="Widget & Experience Settings">
              <div className="space-y-3.5 text-[12.5px]">
                <label className="block">
                  <span className="font-medium text-[#09090B]">Product</span>
                  <select
                    value={selectedId}
                    onChange={(e) => setSelectedId(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 py-2 text-[#09090B]"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>{p.product_name}</option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="font-medium text-[#09090B]">Button Text</span>
                  <input
                    value={buttonLabel}
                    onChange={(e) => setButtonLabel(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 py-2 text-[#09090B]"
                  />
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="font-medium text-[#09090B]">Button Color</span>
                    <input
                      type="color"
                      value={buttonBg}
                      onChange={(e) => setButtonBg(e.target.value)}
                      className="mt-1 h-9 w-full rounded-lg border border-[#E4E4E7] p-1 bg-white cursor-pointer"
                    />
                  </label>
                  <label className="block">
                    <span className="font-medium text-[#09090B]">Text Color</span>
                    <input
                      type="color"
                      value={buttonText}
                      onChange={(e) => setButtonText(e.target.value)}
                      className="mt-1 h-9 w-full rounded-lg border border-[#E4E4E7] p-1 bg-white cursor-pointer"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="font-medium text-[#09090B]">Corner Radius ({buttonRadius}px)</span>
                  <input
                    type="range"
                    min="0"
                    max="24"
                    value={buttonRadius}
                    onChange={(e) => setButtonRadius(Number(e.target.value))}
                    className="mt-1 w-full"
                  />
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="font-medium text-[#09090B]">Button Size</span>
                    <select
                      value={buttonSize}
                      onChange={(e) => setButtonSize(e.target.value as any)}
                      className="mt-1 w-full rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-2 text-[#09090B]"
                    >
                      <option value="sm">Compact</option>
                      <option value="md">Medium</option>
                      <option value="lg">Large</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="font-medium text-[#09090B]">Presentation</span>
                    <select
                      value={presentation}
                      onChange={(e) => setPresentation(e.target.value as any)}
                      className="mt-1 w-full rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-2 text-[#09090B]"
                    >
                      <option value="fullscreen">Fullscreen</option>
                      <option value="popup">Centered Modal</option>
                      <option value="side_panel">Side Drawer</option>
                    </select>
                  </label>
                </div>

                <label className="block">
                  <span className="font-medium text-[#09090B]">Customer Upload Instructions</span>
                  <textarea
                    rows={2}
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 py-2 text-[#09090B]"
                  />
                </label>

                <div className="pt-2 border-t border-[#F4F4F5] space-y-2">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-[#52525B]">Show AI Photo Try-On</span>
                    <input type="checkbox" checked={aiEnabled} onChange={(e) => setAiEnabled(e.target.checked)} className="h-4 w-4" />
                  </label>
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-[#52525B]">Show Live 2D Camera</span>
                    <input type="checkbox" checked={liveEnabled} onChange={(e) => setLiveEnabled(e.target.checked)} className="h-4 w-4" />
                  </label>
                </div>
              </div>
            </SectionCard>
          </div>

          {/* Center & Right: Live Storefront Preview + Publish Status */}
          <div className="lg:col-span-8 space-y-4">
            <div className="rounded-xl border border-[#E4E4E7] bg-white overflow-hidden">
              <div className="border-b border-[#E4E4E7] px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-semibold text-[#09090B]">Live Storefront Preview</span>
                  <StatusBadge status={isPublic ? "published" : "draft"} />
                </div>
                <div className="inline-flex rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-0.5">
                  <button
                    type="button"
                    onClick={() => setDevice("desktop")}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11.5px] font-medium ${
                      device === "desktop" ? "bg-white text-[#09090B] shadow-xs" : "text-[#71717A]"
                    }`}
                  >
                    <Monitor size={13} /> Desktop
                  </button>
                  <button
                    type="button"
                    onClick={() => setDevice("mobile")}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11.5px] font-medium ${
                      device === "mobile" ? "bg-white text-[#09090B] shadow-xs" : "text-[#71717A]"
                    }`}
                  >
                    <Smartphone size={13} /> Mobile
                  </button>
                </div>
              </div>

              <div className="p-6 bg-[#FAFAFA] flex justify-center">
                <div
                  className={`rounded-xl border border-[#E4E4E7] bg-white p-5 transition-all ${
                    device === "mobile" ? "w-[360px]" : "w-full max-w-[680px]"
                  }`}
                >
                  <div className="text-[11px] uppercase tracking-wider text-[#71717A] mb-2">
                    Storefront Product Page Mockup ({presentation})
                  </div>
                  <h3 className="text-[17px] font-semibold text-[#09090B] m-0">{selected.product_name}</h3>
                  <p className="mt-1 text-[12px] text-[#71717A]">{instructions}</p>

                  <div className="mt-4">
                    <button
                      type="button"
                      style={{
                        background: useGradient ? `linear-gradient(135deg, ${buttonBg}, ${gradientTo})` : buttonBg,
                        color: buttonText,
                        borderRadius: `${buttonRadius}px`,
                      }}
                      className={`font-semibold transition hover:opacity-95 ${
                        buttonSize === "sm"
                          ? "px-3.5 py-2 text-[12px]"
                          : buttonSize === "lg"
                            ? "px-6 py-3 text-[15px] w-full"
                            : "px-5 py-2.5 text-[13.5px]"
                      }`}
                    >
                      {buttonLabel}
                    </button>
                  </div>

                  <div className="mt-5 pt-5 border-t border-[#F4F4F5]">
                    <ArLivePreview
                      productName={selected.product_name}
                      productImage={null}
                      buttonLabel={buttonLabel}
                      buttonBg={buttonBg}
                      buttonFg={buttonText}
                      buttonRadius={buttonRadius}
                      pageBg="#FFFFFF"
                      fontColor="#09090B"
                      accent={buttonBg}
                      overlay="rgba(17,17,17,0.75)"
                      arButtonRadius={buttonRadius}
                      arButtonText={buttonLabel}
                      showBranding={selected.show_branding !== false}
                      showProductName
                      mode={selected.ar_mode === "furniture" ? "furniture" : "fashion"}
                      fontFamily="Inter"
                      device={device}
                    />
                  </div>
                </div>
              </div>
            </div>

            <SectionCard title="Storefront Embed Code" description="Changes saved above take effect immediately on this widget.">
              <div className="flex items-center gap-2 rounded-lg border border-[#E4E4E7] bg-[#09090B] px-3 py-2.5 text-white">
                <code className="flex-1 text-[11.5px] font-mono overflow-x-auto">{snippet}</code>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(snippet);
                    setCopied(true);
                    toast.success("Embed snippet copied");
                    setTimeout(() => setCopied(false), 1500);
                  }}
                  className="inline-flex items-center gap-1 rounded-md bg-white/15 px-2.5 py-1 text-[11px] font-medium hover:bg-white/25 shrink-0"
                >
                  {copied ? <Check size={12} /> : <Copy size={12} />} {copied ? "Copied" : "Copy"}
                </button>
              </div>
            </SectionCard>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
