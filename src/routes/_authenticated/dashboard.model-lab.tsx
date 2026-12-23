import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { generateModelVisualization } from "@/lib/scan-ai.functions";
import { PageHeader, SectionCard } from "@/components/dashboard/SaasPrimitives";
import { Sparkles, RefreshCw, BookmarkPlus, Image as ImageIcon, AlertCircle } from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard/model-lab")({
  component: AiModelLabPage,
});

function AiModelLabPage() {
  const { user } = useAuth();
  const genVisFn = useServerFn(generateModelVisualization);

  const [products, setProducts] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [style, setStyle] = useState<"studio_editorial" | "lifestyle_portrait" | "minimalist_room" | "ecommerce_lookbook">("studio_editorial");
  const [pose, setPose] = useState("Front-facing three-quarter view");
  const [generating, setGenerating] = useState(false);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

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

  const handleGenerate = async () => {
    if (!selected || generating) return;
    setGenerating(true);
    setErrorMsg(null);
    try {
      const res = await genVisFn({
        data: { productId: selected.id, style, pose },
      });
      if (!res.ok || !res.imageUrl) {
        setErrorMsg(res.reason || "AI Model Lab could not generate a visualization.");
        return;
      }
      setResultUrl(res.imageUrl);
      toast.success("AI visualization generated");
    } catch (e: any) {
      setErrorMsg(e?.message || "Generation failed.");
    } finally {
      setGenerating(false);
    }
  };

  const saveToMediaLibrary = async () => {
    if (!selected || !resultUrl || !user) return;
    setSaving(true);
    try {
      const prevCust = selected.ar_customization || {};
      const prevGallery = Array.isArray(prevCust.gallery_items) ? prevCust.gallery_items : [];
      const nextGallery = [
        {
          id: crypto.randomUUID(),
          imageUrl: resultUrl,
          approved: true,
          createdAt: new Date().toISOString(),
          source: "model_lab",
        },
        ...prevGallery,
      ].slice(0, 20);
      const { error } = await supabase
        .from("ar_products")
        .update({ ar_customization: { ...prevCust, gallery_items: nextGallery } } as any)
        .eq("id", selected.id)
        .eq("user_id", user.id);
      if (error) throw error;
      toast.success("Saved visualization to product media library");
    } catch (e: any) {
      toast.error(e?.message || "Could not save visualization");
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardShell title="AI Model Lab">
      <PageHeader
        title="AI Model Lab"
        description="Visualize products on AI-generated models or interior scenes. Visualizations are illustrative and do not guarantee exact physical sizing."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-4 space-y-4">
          <SectionCard title="Visualization Controls">
            <div className="space-y-3.5 text-[12.5px]">
              <label className="block">
                <span className="font-medium text-[#09090B]">Product</span>
                <select
                  value={selectedId}
                  onChange={(e) => {
                    setSelectedId(e.target.value);
                    setResultUrl(null);
                    setErrorMsg(null);
                  }}
                  className="mt-1 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 py-2 text-[#09090B]"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>{p.product_name}</option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="font-medium text-[#09090B]">Presentation Style</span>
                <select
                  value={style}
                  onChange={(e) => setStyle(e.target.value as any)}
                  className="mt-1 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 py-2 text-[#09090B]"
                >
                  <option value="studio_editorial">Studio Editorial</option>
                  <option value="lifestyle_portrait">Lifestyle Portrait</option>
                  <option value="ecommerce_lookbook">E-commerce Lookbook</option>
                  <option value="minimalist_room">Minimalist Room (Furniture)</option>
                </select>
              </label>

              <label className="block">
                <span className="font-medium text-[#09090B]">Pose / Framing</span>
                <input
                  value={pose}
                  onChange={(e) => setPose(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 py-2 text-[#09090B]"
                />
              </label>

              <button
                type="button"
                disabled={!selected || generating}
                onClick={handleGenerate}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#155EEF] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[#1149C7] disabled:opacity-50"
              >
                {generating ? <RefreshCw size={14} className="animate-spin" /> : <Sparkles size={14} />}
                {generating ? "Generating…" : resultUrl ? "Regenerate" : "Generate Visualization"}
              </button>

              {errorMsg && (
                <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-2.5 text-[12px] text-red-700">
                  <AlertCircle size={14} className="shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}
            </div>
          </SectionCard>
        </div>

        <div className="lg:col-span-8">
          <SectionCard
            title="Generated Visualization"
            actions={
              resultUrl && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={saveToMediaLibrary}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-[12px] font-medium text-[#09090B] hover:bg-[#F4F4F5]"
                >
                  <BookmarkPlus size={13} /> {saving ? "Saving…" : "Save to Media Library"}
                </button>
              )
            }
          >
            <div className="aspect-[4/3] rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] flex items-center justify-center overflow-hidden p-4">
              {resultUrl ? (
                <img src={resultUrl} alt="AI model visualization" className="max-h-full max-w-full object-contain rounded-lg" />
              ) : (
                <div className="text-center text-[12.5px] text-[#71717A]">
                  <ImageIcon size={32} className="mx-auto mb-2 text-[#A1A1AA]" />
                  {generating ? "Generating visualization via Lovable AI Gateway…" : "Select a style and pose, then click Generate Visualization."}
                </div>
              )}
            </div>
          </SectionCard>
        </div>
      </div>
    </DashboardShell>
  );
}
