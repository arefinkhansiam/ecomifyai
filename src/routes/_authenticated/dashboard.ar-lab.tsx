import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { detectDeviceCapabilities } from "@/lib/ar/capabilities";
import type { DeviceCapabilities } from "@/lib/ar/types";
import { CustomerTryOnRuntime } from "@/components/ar/CustomerTryOnRuntime";
import { FlaskConical, Cpu, CheckCircle2, XCircle } from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard/ar-lab")({
  component: TryOnLabPage,
});

function TryOnLabPage() {
  const { user } = useAuth();
  const [caps, setCaps] = useState<DeviceCapabilities | null>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  useEffect(() => {
    detectDeviceCapabilities().then(setCaps);
  }, []);

  useEffect(() => {
    if (!user) return;
    (supabase as any)
      .from("ar_products")
      .select("id, product_name, ar_mode, ar_subtype, original_image_url, processed_image_url, ar_customization")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }: { data: any[] | null }) => {
        const list = data ?? [];
        setProducts(list);
        if (list.length > 0) setSelectedId(list[0].id);
      });
  }, [user]);

  const selected = products.find((p) => p.id === selectedId);

  useEffect(() => {
    if (!selected) return;
    const imgPath = selected.processed_image_url || selected.original_image_url;
    if (imgPath) {
      if (/^https?:\/\//i.test(imgPath)) setImageUrl(imgPath);
      else {
        supabase.storage
          .from("product-images")
          .createSignedUrl(imgPath, 3600)
          .then(({ data }) => setImageUrl(data?.signedUrl ?? null));
      }
    } else setImageUrl(null);
  }, [selected]);

  const meta = (selected?.ar_customization as any)?.ar_meta ?? {};

  return (
    <DashboardShell title="2D Try-On & Camera Lab">
      <div className="mb-6">
        <h1 className="text-[22px] font-semibold text-[#111111] m-0 flex items-center gap-2">
          <FlaskConical size={20} className="text-[#155EEF]" /> 2D Try-On & Camera Lab
        </h1>
        <p className="mt-1 text-[13px] text-[#595959]">
          Test browser camera permissions, MediaPipe 2D landmark tracking, and AI Photo Try-On with any uploaded product.
        </p>
      </div>

      {/* Browser Capability Diagnostics */}
      <div className="mb-6 rounded-xl bg-white border border-[#E8EBF0] p-5">
        <h2 className="text-[14px] font-semibold text-[#111111] m-0 mb-3 flex items-center gap-2">
          <Cpu size={16} className="text-[#155EEF]" /> Browser Runtime Capabilities
        </h2>
        {caps ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[12px]">
            {[
              ["HTTPS Secure", caps.isSecureContext],
              ["Camera API", caps.hasCameraApi],
              ["WebAssembly", caps.hasWasm],
              [`WebGL v${caps.webglVersion}`, caps.hasWebGL],
            ].map(([label, ok]) => (
              <div
                key={String(label)}
                className="flex items-center gap-2 rounded-lg border border-[#E8EBF0] bg-[#F6F7F9] px-3 py-2"
              >
                {ok ? (
                  <CheckCircle2 size={14} className="text-[#10B981] shrink-0" />
                ) : (
                  <XCircle size={14} className="text-red-500 shrink-0" />
                )}
                <span className="font-medium text-[#111111]">{label}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[12px] text-[#595959]">Inspecting device capabilities…</p>
        )}
      </div>

      {/* Product Selector & Runtime */}
      <div className="rounded-xl bg-white border border-[#E8EBF0] overflow-hidden">
        <div className="border-b border-[#E8EBF0] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="text-[14px] font-semibold text-[#111111]">Interactive Runtime Test</div>
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="rounded-lg border border-[#E8EBF0] bg-white px-3 py-1.5 text-[13px] text-[#111111]"
          >
            {products.length === 0 && <option value="">No products uploaded yet</option>}
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.product_name} ({meta.category || p.ar_mode}
                {p.ar_subtype ? ` · ${p.ar_subtype}` : ""})
              </option>
            ))}
          </select>
        </div>

        <div className="min-h-[540px]">
          {selected && !imageUrl ? (
            <div className="h-[440px] flex flex-col items-center justify-center p-6 text-center bg-[#FAFAFA]">
              <div className="w-12 h-12 rounded-xl bg-[#EEF4FF] text-[#155EEF] flex items-center justify-center mb-3">
                <FlaskConical size={22} />
              </div>
              <div className="text-[15px] font-semibold text-[#09090B]">
                No product image uploaded for "{selected.product_name}"
              </div>
              <p className="mt-1 max-w-sm text-[12.5px] text-[#71717A]">
                Upload a product photo or transparent PNG to test live 2D camera tracking and AI Photo Try-On.
              </p>
              <div className="mt-4 flex items-center gap-2.5">
                <Link
                  to="/dashboard/upload"
                  className="rounded-lg bg-[#155EEF] px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-[#1149C7]"
                >
                  Upload New Product
                </Link>
                <Link
                  to="/dashboard/products/$id/customize"
                  params={{ id: selected.id }}
                  className="rounded-lg border border-[#E4E4E7] bg-white px-4 py-2 text-[12.5px] font-medium text-[#09090B] hover:bg-[#F4F4F5]"
                >
                  Edit This Product
                </Link>
              </div>
            </div>
          ) : selected ? (
            <CustomerTryOnRuntime
              productId={selected.id}
              productName={selected.product_name}
              arMode={meta.category || selected.ar_mode}
              arSubtype={selected.ar_subtype}
              imageUrl={imageUrl}
              overlayUrl={imageUrl}
              dimensionsCm={meta.dimensionsCm}
              liveEnabled={meta.live_enabled !== false}
              aiEnabled={meta.ai_enabled !== false}
              debugOverlay
              calibration={
                meta.transform || meta.clothingAnchors || meta.category_params
                  ? {
                      productId: selected.id,
                      category: (meta.category || "clothing") as any,
                      subtype: selected.ar_subtype,
                      anchorType: meta.anchor_type || "default",
                      transform: meta.transform || { position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
                      eyewear: meta.category_params,
                      jewellery: meta.category_params,
                      clothingAnchors: meta.category_params?.clothingAnchors || meta.clothingAnchors,
                      status: "published",
                      versionNumber: 1,
                    }
                  : null
              }
            />
          ) : (
            <div className="h-[440px] flex items-center justify-center text-[13px] text-[#595959]">
              Upload a product to test it inside the 2D Try-On Lab.
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
