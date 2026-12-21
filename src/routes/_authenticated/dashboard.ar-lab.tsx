import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { detectDeviceCapabilities } from "@/lib/ar/capabilities";
import type { DeviceCapabilities } from "@/lib/ar/types";
import { CustomerTryOnRuntime } from "@/components/ar/CustomerTryOnRuntime";
import { FlaskConical, Cpu, CheckCircle2, XCircle } from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard/ar-lab")({
  component: ArTestingLabPage,
});

function ArTestingLabPage() {
  const { user } = useAuth();
  const [caps, setCaps] = useState<DeviceCapabilities | null>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [glbUrl, setGlbUrl] = useState<string | null>(null);

  useEffect(() => {
    detectDeviceCapabilities().then(setCaps);
  }, []);

  useEffect(() => {
    if (!user) return;
    (supabase as any)
      .from("ar_products")
      .select("id, product_name, ar_mode, ar_subtype, original_image_url, processed_image_url, glb_url, usdz_url, ar_customization")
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

    if (selected.glb_url) {
      if (/^https?:\/\//i.test(selected.glb_url)) setGlbUrl(selected.glb_url);
      else {
        supabase.storage
          .from("product-images")
          .createSignedUrl(selected.glb_url, 3600)
          .then(({ data }) => setGlbUrl(data?.signedUrl ?? null));
      }
    } else setGlbUrl(null);
  }, [selected]);

  return (
    <DashboardShell title="AR Testing Lab">
      <div className="mb-5">
        <h1 className="text-[20px] font-semibold text-[#111111] m-0 flex items-center gap-2">
          <FlaskConical size={18} className="text-[#155EEF]" /> Internal AR Testing Lab
        </h1>
        <p className="text-[13px] text-[#595959] mt-1">
          Inspect live browser capabilities, tracking FPS, and category engine selection before
          publishing products.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-5">
        {/* Capabilities & Product Selector */}
        <div className="space-y-4">
          <div className="rounded-xl bg-white border border-[#E8EBF0] p-4">
            <label className="block text-[12px] font-semibold text-[#111111]">
              Test Product
              <select
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#E8EBF0] px-3 py-2 text-[13px] text-[#111111]"
              >
                {products.length === 0 && <option value="">No products yet</option>}
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.product_name} ({p.ar_mode})
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="rounded-xl bg-white border border-[#E8EBF0] p-4 space-y-2.5">
            <div className="text-[13px] font-semibold text-[#111111] flex items-center gap-2">
              <Cpu size={15} className="text-[#155EEF]" /> Device Capabilities
            </div>
            {caps ? (
              <div className="space-y-1.5 text-[12px]">
                {[
                  { label: "HTTPS Secure Context", ok: caps.isSecureContext },
                  { label: "Camera API", ok: caps.hasCameraApi },
                  { label: `WebGL (v${caps.webglVersion})`, ok: caps.hasWebGL },
                  { label: "WebAssembly", ok: caps.hasWasm },
                  { label: "WebXR immersive-ar", ok: caps.hasWebXRImmersiveAR },
                  { label: "iOS Quick Look", ok: caps.supportsQuickLook },
                  { label: "Android Scene Viewer", ok: caps.supportsSceneViewer },
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between">
                    <span className="text-[#595959]">{row.label}</span>
                    {row.ok ? (
                      <CheckCircle2 size={14} className="text-emerald-600" />
                    ) : (
                      <XCircle size={14} className="text-slate-400" />
                    )}
                  </div>
                ))}
                <div className="pt-2 border-t border-[#E8EBF0] flex justify-between text-[#111111] font-medium">
                  <span>Quality Profile</span>
                  <span className="uppercase">{caps.recommendedProfile}</span>
                </div>
              </div>
            ) : (
              <div className="text-[12px] text-[#595959]">Detecting…</div>
            )}
          </div>
        </div>

        {/* Live Runtime Preview */}
        <div className="rounded-xl border border-[#E8EBF0] bg-white overflow-hidden min-h-[540px]">
          {selected ? (
            <CustomerTryOnRuntime
              productId={selected.id}
              productName={selected.product_name}
              arMode={(selected.ar_customization as any)?.ar_meta?.category || selected.ar_mode}
              arSubtype={selected.ar_subtype}
              imageUrl={imageUrl}
              glbUrl={glbUrl}
              usdzUrl={selected.usdz_url}
              dimensionsCm={(selected.ar_customization as any)?.ar_meta?.dimensionsCm}
              debugOverlay
            />
          ) : (
            <div className="h-full min-h-[540px] flex items-center justify-center text-[13px] text-[#595959]">
              Upload a product to test it inside the AR Lab.
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
