import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { ArLivePreview } from "@/components/ArLivePreview";
import { ColorControl } from "@/components/ColorControl";
import type { FeatureVisibilityConfig } from "@/components/tryon/MobileCustomerTryOn";
import { toSmartSizeChart, type RichSizeChart } from "@/lib/commerce/clothing-sizing";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { useLanguage } from "@/lib/i18n";
import { PageHeader, SectionCard } from "@/components/dashboard/SaasPrimitives";
import { ProductSelector } from "@/components/dashboard/ProductSelector";
import { ExternalLink, Eye, Palette, Save } from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard/storefront")({
  component: StorefrontWorkspacePage,
});

const FONT_OPTIONS = ["Inter", "Space Grotesk", "Plus Jakarta Sans", "DM Sans", "Manrope"];

const DEFAULT_VISIBILITY: Required<FeatureVisibilityConfig> = {
  smartSize: true,
  sizeGuard: true,
  completeYourLook: true,
  reviews: true,
  shareCard: true,
  aiPhotoTryOn: true,
  liveCameraTryOn: true,
  beforeAfter: true,
  cart: true,
};

function StorefrontWorkspacePage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [products, setProducts] = useState<any[]>([]);
  const [thumbs, setThumbs] = useState<Record<string, string>>({});
  const [selectedId, setSelectedId] = useState<string>("");
  const [thumb, setThumb] = useState<string | null>(null);
  const [plan, setPlan] = useState<string>("free");
  const [storeName, setStoreName] = useState<string>("Easibie");
  const [storeLogoUrl, setStoreLogoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [tab, setTab] = useState<"features" | "branding">("features");
  const [previewDevice, setPreviewDevice] = useState<"mobile" | "desktop">("desktop");

  // Storefront & Try-On customization state
  const [buttonLabel, setButtonLabel] = useState("Try It On");
  const [buttonBg, setButtonBg] = useState("#155EEF");
  const [buttonFg, setButtonFg] = useState("#FFFFFF");
  const [buttonRadius, setButtonRadius] = useState(14);
  const [buttonShadow, setButtonShadow] = useState(true);
  const [accentColor, setAccentColor] = useState("#155EEF");
  const [fontFamily, setFontFamily] = useState("Inter");
  const [showBranding, setShowBranding] = useState(true);
  const [defaultCamera, setDefaultCamera] = useState<"front" | "back">("front");
  const [featureVisibility, setFeatureVisibility] = useState<Required<FeatureVisibilityConfig>>(DEFAULT_VISIBILITY);
  const [beforeAfterModes, setBeforeAfterModes] = useState<Array<"slider" | "side_by_side" | "toggle">>(["slider", "side_by_side", "toggle"]);

  const load = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [{ data: prodList }, { data: planRow }, { data: brandingRow }, { data: profileRow }] = await Promise.all([
        supabase
          .from("ar_products")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false }),
        supabase.from("user_plans").select("plan").eq("user_id", user.id).maybeSingle(),
        supabase.from("tryon_branding").select("*").eq("user_id", user.id).maybeSingle(),
        supabase.from("profiles").select("business_name, store_name").eq("id", user.id).maybeSingle(),
      ]);

      const list = prodList ?? [];
      setProducts(list);
      if (!selectedId && list.length > 0) setSelectedId(list[0].id);

      const nextThumbs: Record<string, string> = {};
      await Promise.all(
        list.map(async (p: any) => {
          const raw = p.processed_image_url || p.original_image_url;
          if (!raw) return;
          if (/^https?:\/\//i.test(raw)) {
            nextThumbs[p.id] = raw;
          } else {
            const { data: signed } = await supabase.storage
              .from("product-images")
              .createSignedUrl(raw, 3600);
            if (signed?.signedUrl) nextThumbs[p.id] = signed.signedUrl;
          }
        }),
      );
      setThumbs(nextThumbs);

      setPlan((planRow as any)?.plan || "free");
      const resolvedStoreName =
        (brandingRow as any)?.store_name ||
        (profileRow as any)?.business_name ||
        (profileRow as any)?.store_name ||
        "Easibie";
      setStoreName(resolvedStoreName);

      if ((brandingRow as any)?.logo_url) {
        const rawLogo = (brandingRow as any).logo_url;
        if (/^https?:\/\//i.test(rawLogo)) {
          setStoreLogoUrl(rawLogo);
        } else {
          const { data: signed } = await supabase.storage.from("avatars").createSignedUrl(rawLogo, 3600);
          setStoreLogoUrl(signed?.signedUrl ?? null);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === selectedId) ?? null,
    [products, selectedId],
  );

  useEffect(() => {
    if (!selectedProduct) {
      setThumb(null);
      return;
    }
    const c = (selectedProduct.ar_customization ?? {}) as any;
    setButtonLabel(selectedProduct.button_label || "Try It On");
    setButtonBg(selectedProduct.button_bg_color || "#155EEF");
    setButtonFg(selectedProduct.button_text_color || "#FFFFFF");
    setButtonRadius(selectedProduct.button_border_radius ?? 14);
    setButtonShadow(c.button_shadow !== false);
    setAccentColor(c.accent_color || "#155EEF");
    setFontFamily(c.font_family || "Inter");
    setShowBranding(selectedProduct.show_branding !== false);
    setDefaultCamera(c.default_camera === "environment" || c.default_camera === "back" ? "back" : "front");
    setFeatureVisibility({ ...DEFAULT_VISIBILITY, ...(c.featureVisibility || {}) });
    setBeforeAfterModes(
      Array.isArray(c.beforeAfterModes) && c.beforeAfterModes.length > 0
        ? c.beforeAfterModes
        : ["slider", "side_by_side", "toggle"],
    );

    const rawImg = selectedProduct.processed_image_url || selectedProduct.original_image_url;
    if (!rawImg) {
      setThumb(null);
      return;
    }
    if (/^https?:\/\//i.test(rawImg)) {
      setThumb(rawImg);
    } else {
      supabase.storage
        .from("product-images")
        .createSignedUrl(rawImg, 3600)
        .then(({ data }) => setThumb(data?.signedUrl ?? null));
    }
  }, [selectedProduct]);

  const isPaid = plan !== "free";

  const toggleVis = (key: keyof FeatureVisibilityConfig) => {
    setFeatureVisibility((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleCompareMode = (mode: "slider" | "side_by_side" | "toggle") => {
    setBeforeAfterModes((prev) => {
      if (prev.includes(mode)) {
        if (prev.length === 1) {
          toast.info("Keep at least one comparison mode active");
          return prev;
        }
        return prev.filter((m) => m !== mode);
      }
      return [...prev, mode];
    });
  };

  const save = async () => {
    if (!selectedProduct || !user) return;
    setSaving(true);
    try {
      const prevCust = (selectedProduct.ar_customization ?? {}) as Record<string, any>;
      const { error } = await supabase
        .from("ar_products")
        .update({
          button_label: buttonLabel.trim() || "Try It On",
          button_bg_color: buttonBg,
          button_text_color: buttonFg,
          button_border_radius: buttonRadius,
          show_branding: isPaid ? showBranding : true,
          ar_customization: {
            ...prevCust,
            accent_color: isPaid ? accentColor : "#155EEF",
            font_family: fontFamily,
            button_shadow: buttonShadow,
            default_camera: defaultCamera === "back" ? "environment" : "front",
            featureVisibility,
            beforeAfterModes,
          },
        } as any)
        .eq("id", selectedProduct.id)
        .eq("user_id", user.id);

      if (error) throw error;
      toast.success("Storefront customization saved");
      await load();
    } catch (e: any) {
      toast.error(e?.message || "Failed to save storefront settings");
    } finally {
      setSaving(false);
    }
  };

  const comm = (selectedProduct?.ar_customization?.commerce ?? {}) as Record<string, any>;
  const sizeChart = comm.richSizeChart
    ? toSmartSizeChart(comm.richSizeChart as RichSizeChart)
    : comm.sizeChart ?? null;

  return (
    <DashboardShell title={t("nav.storefront_workspace", "Storefront")}>
      <PageHeader
        title="Storefront Customization & Live Preview"
        description="Customize customer-facing Try-On features, branding, and preview Desktop & Mobile experiences."
        actions={
          selectedProduct ? (
            <div className="flex flex-wrap items-center gap-2">
              <ProductSelector
                products={products.map((p) => ({
                  id: p.id,
                  product_name: p.product_name,
                  imageUrl: thumbs[p.id] ?? null,
                  category: p.ar_customization?.ar_meta?.category || p.ar_mode || "clothing",
                  subtype: p.ar_subtype,
                  price: p.ar_customization?.commerce?.price || null,
                  status: p.status,
                }))}
                value={selectedId}
                onChange={setSelectedId}
                className="w-[280px] sm:w-[320px]"
              />
              <a
                href={`/ar/view/${selectedProduct.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3 py-2 text-[12px] font-medium text-[#09090B] hover:bg-[#FAFAFA]"
              >
                <ExternalLink size={13} /> Open Live Page
              </a>
              <button
                type="button"
                onClick={save}
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-[#1149C7] disabled:opacity-50"
              >
                <Save size={14} /> {saving ? "Saving…" : "Save Changes"}
              </button>
            </div>
          ) : undefined
        }
      />

      {loading ? (
        <div className="h-64 grid place-items-center text-sm text-[#71717A]">
          Loading Storefront workspace…
        </div>
      ) : !selectedProduct ? (
        <SectionCard title="No products yet">
          <p className="text-[13px] text-[#71717A] m-0">
            Create your first product in New Try-On to customize its Storefront experience and preview it here.
          </p>
        </SectionCard>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left: Customization Controls */}
          <div className="xl:col-span-5 space-y-4">
            <div className="inline-flex w-full rounded-xl border border-[#E4E4E7] bg-white p-1">
              <button
                type="button"
                onClick={() => setTab("features")}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-[12.5px] font-semibold transition-colors ${
                  tab === "features" ? "bg-[#155EEF] text-white" : "text-[#52525B] hover:text-[#09090B]"
                }`}
              >
                <Eye size={14} /> Feature Visibility
              </button>
              <button
                type="button"
                onClick={() => setTab("branding")}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-[12.5px] font-semibold transition-colors ${
                  tab === "branding" ? "bg-[#155EEF] text-white" : "text-[#52525B] hover:text-[#09090B]"
                }`}
              >
                <Palette size={14} /> Branding &amp; Appearance
              </button>
            </div>

            {tab === "features" && (
              <SectionCard
                title="Customer-Facing Features"
                description="Enable or hide sections on the customer Try-On page."
              >
                <div className="space-y-2.5">
                  {([
                    { key: "aiPhotoTryOn", label: "AI Photo Try-On" },
                    { key: "liveCameraTryOn", label: "2D Live Camera Try-On" },
                    { key: "beforeAfter", label: "Before & After Comparison" },
                    { key: "smartSize", label: "Smart Size" },
                    { key: "sizeGuard", label: "Size Guard" },
                    { key: "completeYourLook", label: "Complete Your Look (Upsell)" },
                    { key: "reviews", label: "Customer Reviews" },
                    { key: "shareCard", label: "Share Card & Video" },
                    { key: "cart", label: "Add to Cart & Cart Drawer" },
                  ] as const).map(({ key, label }) => (
                    <div
                      key={key}
                      className="flex items-center justify-between rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-3.5 py-2.5"
                    >
                      <span className="text-[13px] font-medium text-[#09090B]">{label}</span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={featureVisibility[key]}
                        onClick={() => toggleVis(key)}
                        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                          featureVisibility[key] ? "bg-[#155EEF]" : "bg-[#CBD5E1]"
                        }`}
                      >
                        <span
                          className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                            featureVisibility[key] ? "translate-x-5" : "translate-x-0.5"
                          }`}
                        />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="mt-4 pt-4 border-t border-[#E4E4E7] space-y-2">
                  <div className="text-[12px] font-semibold text-[#09090B]">
                    Before &amp; After Comparison Modes
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {([
                      { id: "slider", label: "Slider" },
                      { id: "side_by_side", label: "Side-by-Side" },
                      { id: "toggle", label: "Toggle" },
                    ] as const).map((m) => {
                      const active = beforeAfterModes.includes(m.id);
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => toggleCompareMode(m.id)}
                          className={`rounded-lg border px-3 py-1.5 text-[12px] font-semibold ${
                            active
                              ? "border-[#155EEF] bg-[#EEF4FF] text-[#155EEF]"
                              : "border-[#E4E4E7] bg-white text-[#52525B]"
                          }`}
                        >
                          {m.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </SectionCard>
            )}

            {tab === "branding" && (
              <SectionCard
                title="Branding & Appearance"
                description={isPaid ? "Customize button and customer viewer colors." : "Upgrade to a paid plan to remove Easibie branding and unlock custom colors."}
              >
                <div className="space-y-4">
                  {/* Curated 1-Click Theme Presets */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
                        Quick Brand Presets
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setButtonLabel("Try It On");
                          setButtonBg("#155EEF");
                          setButtonFg("#FFFFFF");
                          setButtonRadius(14);
                          setButtonShadow(true);
                          setAccentColor("#155EEF");
                          setFontFamily("Inter");
                          setDefaultCamera("front");
                        }}
                        className="text-[11px] font-medium text-[#155EEF] hover:underline"
                      >
                        Reset defaults
                      </button>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {(
                        [
                          { name: "Easibie", bg: "#155EEF", fg: "#FFFFFF", accent: "#155EEF" },
                          { name: "Midnight", bg: "#09090B", fg: "#FFFFFF", accent: "#09090B" },
                          { name: "Emerald", bg: "#059669", fg: "#FFFFFF", accent: "#059669" },
                          { name: "Plum", bg: "#7C3AED", fg: "#FFFFFF", accent: "#7C3AED" },
                        ] as const
                      ).map((preset) => (
                        <button
                          key={preset.name}
                          type="button"
                          onClick={() => {
                            setButtonBg(preset.bg);
                            setButtonFg(preset.fg);
                            if (isPaid) setAccentColor(preset.accent);
                          }}
                          className="flex items-center gap-2 rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-2 text-[11.5px] font-semibold text-[#09090B] hover:border-[#155EEF]"
                        >
                          <span
                            className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/10"
                            style={{ background: preset.bg }}
                          />
                          <span className="truncate">{preset.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Live Store Button Preview */}
                  <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-4 flex items-center justify-between gap-3">
                    <div className="text-[11.5px] text-[#71717A]">Button preview</div>
                    <span
                      style={{
                        background: buttonBg,
                        color: buttonFg,
                        borderRadius: `${buttonRadius}px`,
                        boxShadow: buttonShadow ? "0 8px 20px -6px rgba(21,94,239,0.4)" : "none",
                        fontFamily: `'${fontFamily}', system-ui, sans-serif`,
                      }}
                      className="px-4 py-2 text-[12.5px] font-semibold pointer-events-none select-none"
                    >
                      {buttonLabel || "Try It On"}
                    </span>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#71717A] mb-1">
                      Store Try-On Button Text
                    </label>
                    <input
                      className="input-base"
                      value={buttonLabel}
                      onChange={(e) => setButtonLabel(e.target.value)}
                      maxLength={40}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <ColorControl label="Button Background" value={buttonBg} onChange={setButtonBg} />
                    <ColorControl label="Button Text" value={buttonFg} onChange={setButtonFg} />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#71717A] mb-1">
                      Button Radius · {buttonRadius}px
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={30}
                      value={buttonRadius}
                      onChange={(e) => setButtonRadius(Number(e.target.value))}
                      className="w-full accent-[#155EEF]"
                    />
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-3.5 py-2.5">
                    <span className="text-[13px] font-medium text-[#09090B]">Button Shadow</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={buttonShadow}
                      onClick={() => setButtonShadow((v) => !v)}
                      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                        buttonShadow ? "bg-[#155EEF]" : "bg-[#CBD5E1]"
                      }`}
                    >
                      <span
                        className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                          buttonShadow ? "translate-x-5" : "translate-x-0.5"
                        }`}
                      />
                    </button>
                  </div>

                  <ColorControl
                    label="Customer Page Accent Color"
                    value={isPaid ? accentColor : "#155EEF"}
                    onChange={(v) => {
                      if (!isPaid) {
                        toast.info("Upgrade to customize accent color");
                        return;
                      }
                      setAccentColor(v);
                    }}
                  />

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#71717A] mb-1">
                      Font Family
                    </label>
                    <select
                      className="input-base"
                      value={fontFamily}
                      onChange={(e) => setFontFamily(e.target.value)}
                    >
                      {FONT_OPTIONS.map((f) => (
                        <option key={f} value={f}>{f}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#71717A] mb-1">
                      Default Mobile Camera
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {(["front", "back"] as const).map((cam) => (
                        <button
                          key={cam}
                          type="button"
                          onClick={() => setDefaultCamera(cam)}
                          className={`rounded-lg border px-3 py-2 text-[12px] font-semibold capitalize ${
                            defaultCamera === cam
                              ? "border-[#155EEF] bg-[#EEF4FF] text-[#155EEF]"
                              : "border-[#E4E4E7] bg-white text-[#52525B]"
                          }`}
                        >
                          {cam} camera
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-3.5 py-2.5">
                    <span className="text-[13px] font-medium text-[#09090B]">
                      Show &ldquo;Powered by Easibie&rdquo; {!isPaid && "(Required on Free)"}
                    </span>
                    <button
                      type="button"
                      disabled={!isPaid}
                      onClick={() => setShowBranding((v) => !v)}
                      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:opacity-50 ${
                        (isPaid ? showBranding : true) ? "bg-[#155EEF]" : "bg-[#CBD5E1]"
                      }`}
                    >
                      <span
                        className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                          (isPaid ? showBranding : true) ? "translate-x-5" : "translate-x-0.5"
                        }`}
                      />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={save}
                    disabled={saving}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#155EEF] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[#1149C7] disabled:opacity-50"
                  >
                    <Save size={14} /> {saving ? "Saving…" : "Save Branding & Appearance"}
                  </button>
                </div>
              </SectionCard>
            )}
          </div>

          {/* Right: Spacious Live Preview */}
          <div className="xl:col-span-7">
            <SectionCard
              title="Live Customer Experience Preview"
              description="Synchronized directly with Easibie's customer-facing Try-On components."
            >
              <ArLivePreview
                productId={selectedProduct.id}
                productImage={thumb}
                productName={selectedProduct.product_name}
                brandName={comm.brand || (isPaid ? storeName : null)}
                price={comm.price || null}
                description={comm.description || null}
                category={selectedProduct.ar_customization?.ar_meta?.category || selectedProduct.ar_mode || "clothing"}
                subtype={selectedProduct.ar_subtype || "top"}
                destinationUrl={comm.destinationUrl || null}
                whatsappUrl={comm.whatsappUrl || null}
                buttonLabel={buttonLabel}
                buttonBg={buttonBg}
                buttonFg={buttonFg}
                buttonRadius={buttonRadius}
                buttonShadow={buttonShadow}
                accent={isPaid ? accentColor : "#155EEF"}
                showBranding={isPaid ? showBranding : true}
                fontFamily={fontFamily}
                storeName={isPaid ? storeName : "Easibie"}
                storeLogoUrl={isPaid ? storeLogoUrl || "/easibie-icon.svg" : "/easibie-icon.svg"}
                isPaidMerchant={isPaid}
                featureVisibility={featureVisibility}
                beforeAfterModes={beforeAfterModes}
                sizeChart={sizeChart}
                sizeGuardEnabled={comm.sizeGuardEnabled !== false}
                defaultCam={defaultCamera}
                device={previewDevice}
                onDeviceChange={setPreviewDevice}
              />
            </SectionCard>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
