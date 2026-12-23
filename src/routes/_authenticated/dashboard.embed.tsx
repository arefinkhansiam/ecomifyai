import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { PageHeader, SectionCard, EmptyState } from "@/components/dashboard/SaasPrimitives";
import {
  Copy,
  Download,
  QrCode,
  ExternalLink,
  Code2,
  Link as LinkIcon,
  Check,
  Tag,
  Upload,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard/embed")({
  validateSearch: (s: Record<string, unknown>) => ({
    product: typeof s.product === "string" ? s.product : undefined,
  }),
  component: EmbedPage,
});

type QrTheme = "dark_on_light" | "blue_on_light" | "light_on_dark";
type SnippetTab = "script" | "shopify" | "react" | "iframe" | "link";

const QR_THEMES: Record<QrTheme, { label: string; dark: string; light: string }> = {
  dark_on_light: { label: "Classic", dark: "#09090B", light: "#FFFFFF" },
  blue_on_light: { label: "Brand Blue", dark: "#155EEF", light: "#FFFFFF" },
  light_on_dark: { label: "Inverted", dark: "#FFFFFF", light: "#09090B" },
};

function EmbedPage() {
  const { user } = useAuth();
  const search = Route.useSearch();
  const [products, setProducts] = useState<
    {
      id: string;
      product_name: string;
      button_label?: string | null;
      button_bg_color?: string | null;
      button_text_color?: string | null;
      button_border_radius?: number | null;
    }[]
  >([]);
  const [selected, setSelected] = useState<string>("");
  const [qrData, setQrData] = useState<string | null>(null);
  const [qrSvg, setQrSvg] = useState<string | null>(null);
  const [qrTheme, setQrTheme] = useState<QrTheme>("dark_on_light");
  const [qrSize, setQrSize] = useState<256 | 512 | 1024>(512);
  const [showHangTag, setShowHangTag] = useState(true);
  const [showBrandLogo, setShowBrandLogo] = useState(true);
  const [showBrandName, setShowBrandName] = useState(true);
  const [showProductName, setShowProductName] = useState(true);
  const [brandName, setBrandName] = useState("Easibie");
  const [brandLogoUrl, setBrandLogoUrl] = useState<string>("/easibie-icon.svg");
  const [activeTab, setActiveTab] = useState<SnippetTab>("script");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const origin = typeof window !== "undefined" ? window.location.origin : "https://easibie.com";

  useEffect(() => {
    if (!user) return;
    Promise.all([
      supabase
        .from("ar_products")
        .select("id, product_name, button_label, button_bg_color, button_text_color, button_border_radius")
        .eq("user_id", user.id)
        .in("status", ["ready", "published"])
        .order("created_at", { ascending: false }),
      supabase.from("tryon_branding").select("store_name, logo_url").eq("user_id", user.id).maybeSingle(),
      supabase.from("profiles").select("business_name, store_name").eq("id", user.id).maybeSingle(),
      supabase.from("user_plans").select("plan").eq("user_id", user.id).maybeSingle(),
    ]).then(async ([{ data }, { data: branding }, { data: profile }, { data: planRow }]) => {
      const rows = (data ?? []) as any[];
      setProducts(rows);
      const requested =
        search.product && rows.some((p) => p.id === search.product) ? search.product : rows[0]?.id;
      if (requested) setSelected(requested);

      const isPaid = ((planRow as any)?.plan || "free") !== "free";
      if (isPaid) {
        const resolvedName =
          (branding as any)?.store_name ||
          (profile as any)?.business_name ||
          (profile as any)?.store_name ||
          "Easibie";
        setBrandName(resolvedName);
        const rawLogo = (branding as any)?.logo_url;
        if (rawLogo) {
          if (/^https?:\/\//i.test(rawLogo)) {
            setBrandLogoUrl(rawLogo);
          } else {
            const { data: signed } = await supabase.storage.from("avatars").createSignedUrl(rawLogo, 3600);
            if (signed?.signedUrl) setBrandLogoUrl(signed.signedUrl);
          }
        }
      }
    });
  }, [user, search.product]);

  const selectedProduct = products.find((p) => p.id === selected);

  const url = useMemo(() => {
    if (!selected) return "";
    return `${origin}/ar/view/${selected}`;
  }, [selected, origin]);

  useEffect(() => {
    if (!url) return;
    const palette = QR_THEMES[qrTheme];
    QRCode.toDataURL(url, {
      width: qrSize,
      margin: 2,
      color: { dark: palette.dark, light: palette.light },
    }).then(setQrData);
    QRCode.toString(url, {
      type: "svg",
      margin: 2,
      color: { dark: palette.dark, light: palette.light },
    }).then(setQrSvg);
  }, [url, qrTheme, qrSize]);

  const snippets: Record<SnippetTab, { title: string; hint: string; code: string }> = {
    script: {
      title: "Universal Website Script",
      hint: "Paste this script anywhere on your product page to render your branded Try-On button.",
      code: `<!-- Easibie Try-On button -->\n<script src="${origin}/widget.js" data-product-id="${selected}" async></script>`,
    },
    shopify: {
      title: "Shopify (Liquid)",
      hint: "Paste into your Shopify product template (e.g. sections/main-product.liquid).",
      code: `{% comment %} Easibie Try-On button — Shopify {% endcomment %}\n<div class="easibie-tryon" style="margin-top:12px;">\n  <script src="${origin}/widget.js" data-product-id="${selected}" async></script>\n</div>`,
    },
    react: {
      title: "React / Next.js Component",
      hint: "Drop this into a client product component or open the hosted viewer in a modal.",
      code: `export function EasibieTryOnButton() {\n  return (\n    <a\n      href="${url}"\n      target="_blank"\n      rel="noopener noreferrer"\n      style={{\n        display: "inline-flex",\n        alignItems: "center",\n        padding: "10px 18px",\n        borderRadius: "${selectedProduct?.button_border_radius ?? 10}px",\n        background: "${selectedProduct?.button_bg_color || "#155EEF"}",\n        color: "${selectedProduct?.button_text_color || "#FFFFFF"}",\n        fontWeight: 600,\n        textDecoration: "none",\n      }}\n    >\n      ${selectedProduct?.button_label || "Try On Virtually"}\n    </a>\n  );\n}`,
    },
    iframe: {
      title: "Embedded Iframe",
      hint: "Embed the full Try-On experience directly inside a custom page section.",
      code: `<iframe\n  src="${url}"\n  width="100%"\n  height="680"\n  style="border:0;border-radius:16px"\n  allow="camera"\n></iframe>`,
    },
    link: {
      title: "Direct Share Link",
      hint: "Share via Instagram bio, SMS, email campaigns, or packaging QR codes.",
      code: url,
    },
  };

  const copy = (text: string, label: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
    toast.success(`${label} copied`);
  };

  const downloadSvg = () => {
    if (!qrSvg) return;
    const blob = new Blob([qrSvg], { type: "image/svg+xml" });
    const href = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = href;
    a.download = `easibie-qr-${selected.slice(0, 8)}.svg`;
    a.click();
    URL.revokeObjectURL(href);
  };

  if (products.length === 0) {
    return (
      <DashboardShell title="Embed & Share">
        <PageHeader
          title="Embed & Share"
          description="Generate QR codes, direct links, and storefront snippets for your ready products."
        />
        <SectionCard>
          <EmptyState
            icon={<QrCode size={20} />}
            title="No ready products yet"
            description="Upload a product photo first to generate its QR code, direct link, and storefront embed snippets."
            action={
              <Link
                to="/dashboard/upload"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-[#1149C7]"
              >
                <Upload size={14} /> Upload Product
              </Link>
            }
          />
        </SectionCard>
      </DashboardShell>
    );
  }

  const activeSnippet = snippets[activeTab];

  return (
    <DashboardShell title="Embed & Share">
      <PageHeader
        title="Embed & Share"
        description="Customize QR codes, build tracked campaign links, and copy storefront code for any platform."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
              aria-label="Select product"
              className="rounded-lg border border-[#E4E4E7] bg-white px-3 py-2 text-[13px] font-medium text-[#09090B]"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.product_name}
                </option>
              ))}
            </select>
            {url && (
              <>
                <button
                  type="button"
                  onClick={() => copy(url, "Direct link", "top-link")}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3 py-2 text-[12.5px] font-medium text-[#09090B] hover:bg-[#FAFAFA]"
                >
                  {copiedKey === "top-link" ? <Check size={13} className="text-emerald-600" /> : <LinkIcon size={13} />}
                  Copy Link
                </button>
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-[#1149C7]"
                >
                  Open Live Try-On <ExternalLink size={13} />
                </a>
              </>
            )}
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: QR Studio & Hang-Tag Preview */}
        <SectionCard title="QR Code & Packaging Studio" className="lg:col-span-5">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-1.5">
                {(Object.keys(QR_THEMES) as QrTheme[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setQrTheme(t)}
                    className={`rounded-lg px-2.5 py-1.5 text-[11.5px] font-medium border transition ${
                      qrTheme === t
                        ? "border-[#155EEF] bg-[#EEF4FF] text-[#155EEF]"
                        : "border-[#E4E4E7] bg-white text-[#52525B]"
                    }`}
                  >
                    {QR_THEMES[t].label}
                  </button>
                ))}
              </div>
              <select
                value={qrSize}
                onChange={(e) => setQrSize(Number(e.target.value) as 256 | 512 | 1024)}
                aria-label="QR resolution"
                className="rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1 text-[11.5px] text-[#09090B]"
              >
                <option value={256}>256px</option>
                <option value={512}>512px</option>
                <option value={1024}>1024px</option>
              </select>
            </div>

            <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-5 flex flex-col items-center text-center">
              {qrData ? (
                <div
                  className={`rounded-xl border border-[#E4E4E7] p-4 min-w-[224px] ${
                    qrTheme === "light_on_dark" ? "bg-[#09090B] text-white" : "bg-white text-[#09090B]"
                  }`}
                >
                  {(showBrandLogo || showBrandName) && (
                    <div className="mb-3 pb-2.5 border-b border-current/10 flex items-center justify-center gap-2">
                      {showBrandLogo && (
                        <img
                          src={brandLogoUrl}
                          alt={brandName}
                          className="w-6 h-6 rounded-md object-cover shrink-0"
                        />
                      )}
                      {showBrandName && (
                        <span className="text-[13px] font-bold tracking-tight truncate max-w-[160px]">
                          {brandName}
                        </span>
                      )}
                    </div>
                  )}

                  <img
                    src={qrData}
                    alt={`QR code for ${selectedProduct?.product_name ?? "product"}`}
                    className="w-48 h-48 mx-auto rounded-lg"
                  />

                  {(showHangTag || showProductName) && (
                    <div className="mt-3 pt-2.5 border-t border-current/10">
                      {showHangTag && (
                        <div className="text-[12px] font-semibold">Scan to Try On Virtually</div>
                      )}
                      {showProductName && (
                        <div className="text-[11px] opacity-75 truncate max-w-[196px] mx-auto mt-0.5">
                          {selectedProduct?.product_name}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="w-48 h-48 rounded-xl bg-[#E4E4E7] animate-pulse" />
              )}

              {/* ON/OFF Toggles for QR Card Elements */}
              <div className="mt-4 w-full max-w-[280px] grid grid-cols-2 gap-2 text-left">
                {(
                  [
                    { label: "Brand Logo", checked: showBrandLogo, onChange: setShowBrandLogo },
                    { label: "Brand Name", checked: showBrandName, onChange: setShowBrandName },
                    { label: "Product Name", checked: showProductName, onChange: setShowProductName },
                    { label: "Scan Label", checked: showHangTag, onChange: setShowHangTag },
                  ] as const
                ).map((item) => (
                  <label
                    key={item.label}
                    className="flex items-center justify-between gap-2 rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-[11.5px] font-medium text-[#09090B] cursor-pointer"
                  >
                    <span className="truncate">{item.label}</span>
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={(e) => item.onChange(e.target.checked)}
                      className="accent-[#155EEF]"
                    />
                  </label>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {qrData && (
                <button
                  type="button"
                  onClick={async () => {
                    const pad = Math.round(qrSize * 0.08);
                    const hasHeader = showBrandLogo || showBrandName;
                    const hasFooter = showHangTag || showProductName;
                    const headerH = hasHeader ? Math.round(qrSize * 0.14) : 0;
                    const footerH = hasFooter ? Math.round(qrSize * 0.16) : 0;
                    const w = qrSize + pad * 2;
                    const h = qrSize + pad * 2 + headerH + footerH;
                    const canvas = document.createElement("canvas");
                    canvas.width = w;
                    canvas.height = h;
                    const ctx = canvas.getContext("2d");
                    if (!ctx) return;
                    const isDark = qrTheme === "light_on_dark";
                    ctx.fillStyle = isDark ? "#09090B" : "#FFFFFF";
                    ctx.fillRect(0, 0, w, h);
                    ctx.fillStyle = isDark ? "#FFFFFF" : "#09090B";

                    if (hasHeader) {
                      ctx.font = `700 ${Math.round(qrSize * 0.055)}px Inter, sans-serif`;
                      ctx.textBaseline = "middle";
                      ctx.textAlign = "center";
                      const centerY = pad + headerH / 2 - 4;
                      if (showBrandLogo) {
                        try {
                          const logoImg = new Image();
                          logoImg.crossOrigin = "anonymous";
                          await new Promise<void>((res, rej) => {
                            logoImg.onload = () => res();
                            logoImg.onerror = () => rej();
                            logoImg.src = brandLogoUrl;
                          });
                          const iconSize = Math.round(qrSize * 0.075);
                          const textW = showBrandName ? ctx.measureText(brandName).width + 12 : 0;
                          const startX = (w - iconSize - textW) / 2;
                          ctx.drawImage(logoImg, startX, centerY - iconSize / 2, iconSize, iconSize);
                          if (showBrandName) {
                            ctx.textAlign = "left";
                            ctx.fillText(brandName, startX + iconSize + 12, centerY);
                          }
                        } catch {
                          if (showBrandName) ctx.fillText(brandName, w / 2, centerY);
                        }
                      } else if (showBrandName) {
                        ctx.fillText(brandName, w / 2, centerY);
                      }
                    }

                    const qrImg = new Image();
                    await new Promise<void>((res) => {
                      qrImg.onload = () => res();
                      qrImg.src = qrData;
                    });
                    ctx.drawImage(qrImg, pad, pad + headerH, qrSize, qrSize);

                    if (hasFooter) {
                      ctx.textAlign = "center";
                      ctx.textBaseline = "middle";
                      let y = pad + headerH + qrSize + Math.round(footerH * 0.35);
                      if (showHangTag) {
                        ctx.font = `600 ${Math.round(qrSize * 0.045)}px Inter, sans-serif`;
                        ctx.fillText("Scan to Try On Virtually", w / 2, y);
                        y += Math.round(qrSize * 0.06);
                      }
                      if (showProductName && selectedProduct?.product_name) {
                        ctx.font = `500 ${Math.round(qrSize * 0.04)}px Inter, sans-serif`;
                        ctx.globalAlpha = 0.75;
                        ctx.fillText(selectedProduct.product_name, w / 2, y);
                        ctx.globalAlpha = 1;
                      }
                    }

                    const a = document.createElement("a");
                    a.href = canvas.toDataURL("image/png");
                    a.download = `easibie-qr-${selected.slice(0, 8)}-${qrSize}px.png`;
                    a.click();
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#155EEF] px-3 py-2 text-[12.5px] font-semibold text-white hover:bg-[#1149C7]"
                >
                  <Download size={13} /> Download PNG
                </button>
              )}
              <button
                type="button"
                onClick={downloadSvg}
                disabled={!qrSvg}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3 py-2 text-[12.5px] font-medium text-[#09090B] hover:bg-[#FAFAFA] disabled:opacity-50"
              >
                <Download size={13} /> Download SVG
              </button>
            </div>
          </div>
        </SectionCard>

        {/* Right: Code Snippets + UTM Builder + Button Preview */}
        <div className="lg:col-span-7 space-y-5">
          <SectionCard title="Storefront Embed Snippets">
            <div className="flex flex-wrap gap-1.5 mb-4">
              {(
                [
                  ["script", "Website Script"],
                  ["shopify", "Shopify Liquid"],
                  ["react", "React / Next.js"],
                  ["iframe", "Iframe"],
                  ["link", "Direct Link"],
                ] as const
              ).map(([tabId, label]) => (
                <button
                  key={tabId}
                  type="button"
                  onClick={() => setActiveTab(tabId)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-medium border transition ${
                    activeTab === tabId
                      ? "border-[#155EEF] bg-[#EEF4FF] text-[#155EEF]"
                      : "border-[#E4E4E7] bg-white text-[#52525B] hover:bg-[#FAFAFA]"
                  }`}
                >
                  <Code2 size={13} /> {label}
                </button>
              ))}
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="text-[13px] font-semibold text-[#09090B]">
                  {activeSnippet.title}
                </div>
                <button
                  type="button"
                  onClick={() => copy(activeSnippet.code, activeSnippet.title, activeTab)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-3 py-1.5 text-[11.5px] font-semibold text-white hover:bg-[#1149C7]"
                >
                  {copiedKey === activeTab ? <Check size={12} /> : <Copy size={12} />}
                  {copiedKey === activeTab ? "Copied" : "Copy code"}
                </button>
              </div>
              <p className="text-[12px] text-[#71717A] mb-3">{activeSnippet.hint}</p>
              <pre className="rounded-xl border border-[#27272A] bg-[#09090B] p-4 text-[12px] font-mono text-[#E4E4E7] overflow-x-auto whitespace-pre-wrap break-all m-0">
                {activeSnippet.code}
              </pre>
            </div>
          </SectionCard>
        </div>
      </div>
    </DashboardShell>
  );
}
