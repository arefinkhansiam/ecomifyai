import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { resolveCategory } from "@/lib/ar/runtime-adapter";
import { PageHeader, SectionCard } from "@/components/dashboard/SaasPrimitives";
import { Sparkles, Upload, RefreshCw, AlertCircle, BookmarkPlus, Image as ImageIcon } from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard/playground")({
  component: TryOnPlaygroundPage,
});

function TryOnPlaygroundPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [sourcePhoto, setSourcePhoto] = useState<string | null>(null);
  const [generatedUrl, setGeneratedUrl] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savingResult, setSavingResult] = useState(false);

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
      });
  }, [user]);

  const selected = useMemo(() => products.find((p) => p.id === selectedId) ?? null, [products, selectedId]);

  const handlePhotoUpload = (file: File | null) => {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type.toLowerCase())) {
      toast.error("Please upload a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Image exceeds 10 MB limit.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setSourcePhoto(String(reader.result || ""));
      setGeneratedUrl(null);
      setErrorMsg(null);
    };
    reader.readAsDataURL(file);
  };

  const runGeneration = async () => {
    if (!selected || !sourcePhoto || generating) return;
    setGenerating(true);
    setErrorMsg(null);
    try {
      const meta = selected.ar_customization?.ar_meta || {};
      const resolved = resolveCategory(meta.category || selected.ar_mode, selected.ar_subtype);
      const res = await fetch("/api/public/ar-compose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: selected.id,
          captureBase64: sourcePhoto,
          mode: resolved.category,
          subtype: resolved.subtype,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || `Generation failed (${res.status})`);
      if (data?.fallback) {
        const msg =
          data.reason === "credits_exhausted"
            ? "AI credits exhausted on Lovable AI Gateway."
            : data.reason === "busy"
              ? "AI Gateway is busy; please retry."
              : `AI generation could not complete (${data.reason || "unavailable"}).`;
        setErrorMsg(msg);
        return;
      }
      setGeneratedUrl(data.imageUrl);
      toast.success("AI Photo Try-On generated");
    } catch (e: any) {
      setErrorMsg(e?.message || "Generation failed.");
    } finally {
      setGenerating(false);
    }
  };

  const saveToGallery = async () => {
    if (!selected || !generatedUrl || !user) return;
    setSavingResult(true);
    try {
      const prevCust = selected.ar_customization || {};
      const prevGallery = Array.isArray(prevCust.gallery_items) ? prevCust.gallery_items : [];
      const nextGallery = [
        {
          id: crypto.randomUUID(),
          imageUrl: generatedUrl,
          approved: true,
          createdAt: new Date().toISOString(),
          source: "playground",
        },
        ...prevGallery,
      ].slice(0, 20);

      const { error } = await supabase
        .from("ar_products")
        .update({ ar_customization: { ...prevCust, gallery_items: nextGallery } } as any)
        .eq("id", selected.id)
        .eq("user_id", user.id);
      if (error) throw error;
      toast.success("Saved to product Try-On Gallery");
    } catch (e: any) {
      toast.error(e?.message || "Failed to save result");
    } finally {
      setSavingResult(false);
    }
  };

  return (
    <DashboardShell title="Try-On Playground">
      <PageHeader
        title="AI Try-On Playground"
        description="Upload a model or room photo once, then test multiple products side-by-side before publishing."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-4 space-y-4">
          <SectionCard title="1. Base Photo (Model or Room)">
            <label className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#D4D4D8] bg-[#FAFAFA] p-6 text-center cursor-pointer hover:border-[#155EEF]">
              <Upload size={20} className="text-[#155EEF]" />
              <span className="mt-2 text-[12.5px] font-medium text-[#09090B]">
                {sourcePhoto ? "Replace test photo" : "Upload test photo"}
              </span>
              <span className="mt-0.5 text-[11px] text-[#71717A]">JPG, PNG, WebP · max 10 MB</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                hidden
                onChange={(e) => handlePhotoUpload(e.target.files?.[0] ?? null)}
              />
            </label>
          </SectionCard>

          <SectionCard title="2. Select Product">
            <select
              value={selectedId}
              onChange={(e) => {
                setSelectedId(e.target.value);
                setGeneratedUrl(null);
                setErrorMsg(null);
              }}
              className="w-full rounded-lg border border-[#E4E4E7] bg-white px-3 py-2 text-[13px] text-[#09090B]"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.product_name} ({p.status})
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={!selected || !sourcePhoto || generating}
              onClick={runGeneration}
              className="mt-4 w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#155EEF] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[#1149C7] disabled:opacity-50"
            >
              {generating ? <RefreshCw size={14} className="animate-spin" /> : <Sparkles size={14} />}
              {generating ? "Generating…" : "Generate AI Try-On"}
            </button>

            {errorMsg && (
              <div className="mt-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-2.5 text-[12px] text-red-700">
                <AlertCircle size={14} className="shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}
          </SectionCard>
        </div>

        <div className="lg:col-span-8">
          <SectionCard
            title="Original vs Generated Result"
            actions={
              generatedUrl && (
                <button
                  type="button"
                  disabled={savingResult}
                  onClick={saveToGallery}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-[12px] font-medium text-[#09090B] hover:bg-[#F4F4F5]"
                >
                  <BookmarkPlus size={13} /> {savingResult ? "Saving…" : "Save to Gallery"}
                </button>
              )
            }
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-3">
                <div className="text-[11px] font-medium text-[#71717A] mb-2">Original Photo</div>
                <div className="aspect-[3/4] flex items-center justify-center overflow-hidden rounded-lg bg-white">
                  {sourcePhoto ? (
                    <img src={sourcePhoto} alt="Original" className="max-h-full max-w-full object-contain" />
                  ) : (
                    <ImageIcon size={28} className="text-[#A1A1AA]" />
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-3">
                <div className="text-[11px] font-medium text-[#71717A] mb-2">AI Try-On Result</div>
                <div className="aspect-[3/4] flex items-center justify-center overflow-hidden rounded-lg bg-white">
                  {generatedUrl ? (
                    <img src={generatedUrl} alt="Generated try-on" className="max-h-full max-w-full object-contain" />
                  ) : (
                    <div className="text-center px-4 text-[12px] text-[#71717A]">
                      {generating ? "Generating try-on…" : "Click Generate AI Try-On to preview"}
                    </div>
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
