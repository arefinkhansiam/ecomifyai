import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { registerAssetVersion } from "@/lib/ar-pipeline.functions";
import { validateImageMetadata } from "@/lib/ar/validation";
import type { ProcessedImagePipelineOutput } from "@/lib/ar/image-processor";
import { PageHeader, SectionCard, StatusBadge } from "@/components/dashboard/SaasPrimitives";
import { CheckCircle2, AlertTriangle, Image as ImageIcon, Sparkles, Upload } from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard/assets")({
  component: AssetStudioPage,
});

function AssetStudioPage() {
  const { user } = useAuth();
  const registerVerFn = useServerFn(registerAssetVersion);

  const [products, setProducts] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [origUrl, setOrigUrl] = useState<string | null>(null);
  const [procUrl, setProcUrl] = useState<string | null>(null);
  const [draftOutput, setDraftOutput] = useState<ProcessedImagePipelineOutput | null>(null);
  const [draftPreviewUrl, setDraftPreviewUrl] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [approving, setApproving] = useState(false);

  const loadProducts = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("ar_products")
      .select("id, product_name, ar_mode, ar_subtype, original_image_url, processed_image_url, file_size_bytes, ar_customization")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    const list = data ?? [];
    setProducts(list);
    if (!selectedId && list.length > 0) setSelectedId(list[0].id);
  };

  useEffect(() => {
    loadProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const selected = useMemo(() => products.find((p) => p.id === selectedId) ?? null, [products, selectedId]);

  useEffect(() => {
    if (!selected) return;
    setDraftOutput(null);
    setDraftPreviewUrl(null);

    const sign = async (p: string | null | undefined, setter: (v: string | null) => void) => {
      if (!p) { setter(null); return; }
      if (/^https?:\/\//i.test(p)) { setter(p); return; }
      const { data } = await supabase.storage.from("product-images").createSignedUrl(p, 3600);
      setter(data?.signedUrl ?? null);
    };
    sign(selected.original_image_url, setOrigUrl);
    sign(selected.processed_image_url, setProcUrl);
  }, [selected]);

  const handlePrepareFile = async (file: File | null) => {
    if (!file || !selected) return;
    setProcessing(true);
    try {
      const { runClientAutoAssetPipeline } = await import("@/lib/ar/image-processor");
      const meta = selected.ar_customization?.ar_meta || {};
      const out = await runClientAutoAssetPipeline(
        file,
        meta.category || selected.ar_mode,
        selected.ar_subtype,
        false,
      );
      setDraftOutput(out);
      const previewFile = out.processedFile ?? file;
      setDraftPreviewUrl(URL.createObjectURL(previewFile));
      if (!out.validation.valid) {
        toast.warning("Image has validation warnings — review checks before approving.");
      } else {
        toast.success(
          out.backgroundRemoved
            ? `Prepared transparent PNG (${Math.round(out.removedRatio * 100)}% background removed)`
            : "Image validated and ready for review",
        );
      }
    } catch (e: any) {
      toast.error(e?.message || "Asset preparation failed");
    } finally {
      setProcessing(false);
    }
  };

  const handleApproveAndReplace = async () => {
    if (!draftOutput || !selected || !user) return;
    const fileToSave = draftOutput.processedFile;
    if (!fileToSave) {
      toast.error("No processed transparent overlay was generated; upload a transparent PNG/WebP directly.");
      return;
    }
    setApproving(true);
    try {
      const path = `${user.id}/${crypto.randomUUID()}-overlay.png`;
      const { error: upErr } = await supabase.storage
        .from("product-images")
        .upload(path, fileToSave, { contentType: "image/png" });
      if (upErr) throw upErr;

      const { error: dbErr } = await supabase
        .from("ar_products")
        .update({ processed_image_url: path, status: "ready" })
        .eq("id", selected.id)
        .eq("user_id", user.id);
      if (dbErr) throw dbErr;

      await registerVerFn({
        data: {
          productId: selected.id,
          assetType: "processed_png",
          storagePath: path,
          fileSizeBytes: fileToSave.size,
          validationResult: draftOutput.validation as unknown as Record<string, unknown>,
          qualityScore: draftOutput.validation.score,
          publishImmediately: true,
        },
      }).catch(() => {});

      toast.success("Approved and saved new 2D overlay asset");
      setDraftOutput(null);
      setDraftPreviewUrl(null);
      await loadProducts();
    } catch (e: any) {
      toast.error(e?.message || "Could not save approved asset");
    } finally {
      setApproving(false);
    }
  };

  const meta = selected?.ar_customization?.ar_meta || {};
  const category = meta.category || selected?.ar_mode || "clothing";
  const formatValidation = draftOutput
    ? validateImageMetadata({
        mimeType: draftOutput.processedFile ? "image/png" : "image/jpeg",
        sizeBytes: draftOutput.processedFile?.size ?? 500_000,
        width: draftOutput.analysis.width,
        height: draftOutput.analysis.height,
        requireTransparentFormat: category !== "furniture",
      })
    : null;

  return (
    <DashboardShell title="Asset Studio">
      <PageHeader
        title="AI Product Asset Studio"
        description="Prepare transparent 2D overlays, inspect image quality, and approve assets before updating live products."
        actions={
          selected && (
            <label className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-[#1149C7] cursor-pointer">
              <Upload size={14} /> {processing ? "Preparing…" : "Upload & Prepare Asset"}
              <input
                type="file"
                accept="image/png,image/webp,image/jpeg"
                hidden
                disabled={processing}
                onChange={(e) => handlePrepareFile(e.target.files?.[0] ?? null)}
              />
            </label>
          )
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-4 space-y-4">
          <SectionCard title="Select Product">
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full rounded-lg border border-[#E4E4E7] bg-white px-3 py-2 text-[13px] text-[#09090B]"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.product_name} ({p.ar_customization?.ar_meta?.category || p.ar_mode})
                </option>
              ))}
            </select>
            {selected && (
              <div className="mt-3 text-[12px] text-[#71717A] space-y-1">
                <div>Category: <strong className="text-[#09090B] capitalize">{category}</strong></div>
                <div>Subtype: <strong className="text-[#09090B]">{selected.ar_subtype || "Default"}</strong></div>
                <div>
                  Requirement:{" "}
                  <strong className="text-[#09090B]">
                    {category === "furniture"
                      ? "Reference photo for AI Room Placement"
                      : "Transparent PNG/WebP for Live 2D Camera"}
                  </strong>
                </div>
              </div>
            )}
          </SectionCard>

          {formatValidation && (
            <SectionCard
              title="Asset Quality Checks"
              actions={<StatusBadge status={formatValidation.valid ? "ready" : "failed"} label={`QA ${formatValidation.score}/100`} />}
            >
              <div className="space-y-2 text-[12px]">
                {formatValidation.checks.map((c) => (
                  <div key={c.name} className="flex items-start gap-2">
                    {c.passed ? (
                      <CheckCircle2 size={14} className="text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle size={14} className="text-amber-600 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <div className="font-medium text-[#09090B]">{c.name}</div>
                      <div className="text-[#71717A]">{c.detail}</div>
                    </div>
                  </div>
                ))}
              </div>

              {draftOutput?.processedFile && (
                <button
                  type="button"
                  disabled={approving}
                  onClick={handleApproveAndReplace}
                  className="mt-4 w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#09090B] px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-[#27272A]"
                >
                  <Sparkles size={13} /> {approving ? "Saving…" : "Approve & Replace Active Overlay"}
                </button>
              )}
            </SectionCard>
          )}
        </div>

        <div className="lg:col-span-8">
          <SectionCard title="Side-by-Side Asset Comparison" description="Original product photo vs prepared 2D overlay.">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A] mb-2">Original Photo</div>
                <div className="aspect-square flex items-center justify-center">
                  {origUrl ? (
                    <img src={origUrl} alt="Original" className="max-h-full max-w-full object-contain" />
                  ) : (
                    <ImageIcon size={28} className="text-[#A1A1AA]" />
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-[#E4E4E7] bg-[radial-gradient(#e4e4e7_1px,transparent_1px)] [background-size:16px_16px] p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A] mb-2">
                  {draftPreviewUrl ? "Prepared Overlay (Pending Approval)" : "Current Active Overlay"}
                </div>
                <div className="aspect-square flex items-center justify-center">
                  {draftPreviewUrl || procUrl ? (
                    <img
                      src={draftPreviewUrl || procUrl!}
                      alt="Prepared 2D overlay"
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : (
                    <ImageIcon size={28} className="text-[#A1A1AA]" />
                  )}
                </div>
              </div>
            </div>
          </SectionCard>
        </div>
      </div>
    </DashboardShell>
  );
}
