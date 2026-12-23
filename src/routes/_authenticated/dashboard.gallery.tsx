import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { PageHeader, SectionCard, EmptyState, StatusBadge } from "@/components/dashboard/SaasPrimitives";
import { Images, Check, X, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard/gallery")({
  component: TryOnGalleryPage,
});

function TryOnGalleryPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("ar_products")
      .select("id, product_name, ar_customization")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    const list = data ?? [];
    setProducts(list);
    if (!selectedId && list.length > 0) setSelectedId(list[0].id);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const selected = useMemo(() => products.find((p) => p.id === selectedId) ?? null, [products, selectedId]);
  const galleryEnabled = Boolean(selected?.ar_customization?.gallery_enabled);
  const items: Array<{ id: string; imageUrl: string; approved: boolean; createdAt: string; source?: string }> =
    Array.isArray(selected?.ar_customization?.gallery_items) ? selected.ar_customization.gallery_items : [];

  const updateGallery = async (patch: { gallery_enabled?: boolean; gallery_items?: any[] }) => {
    if (!selected || !user) return;
    setSaving(true);
    try {
      const prevCust = selected.ar_customization || {};
      const { error } = await supabase
        .from("ar_products")
        .update({ ar_customization: { ...prevCust, ...patch } } as any)
        .eq("id", selected.id)
        .eq("user_id", user.id);
      if (error) throw error;
      toast.success("Gallery updated");
      await load();
    } catch (e: any) {
      toast.error(e?.message || "Failed to update gallery");
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardShell title="Try-On Gallery">
      <PageHeader
        title="Customer Try-On Gallery"
        description="Optional gallery for featuring merchant-approved try-on visuals. Disabled by default until enabled with consent."
      />

      <div className="space-y-4">
        <SectionCard title="Gallery Settings">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="rounded-lg border border-[#E4E4E7] bg-white px-3 py-2 text-[13px] text-[#09090B]"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.product_name}</option>
              ))}
            </select>

            {selected && (
              <div className="flex items-center gap-3">
                <StatusBadge status={galleryEnabled ? "active" : "disabled"} label={galleryEnabled ? "Enabled" : "Disabled"} />
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => updateGallery({ gallery_enabled: !galleryEnabled })}
                  className="rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-[12px] font-medium text-[#09090B] hover:bg-[#F4F4F5]"
                >
                  {galleryEnabled ? "Disable Public Gallery" : "Enable Public Gallery"}
                </button>
              </div>
            )}
          </div>
          <div className="mt-3 flex items-center gap-2 text-[11.5px] text-[#71717A]">
            <ShieldCheck size={14} className="text-emerald-600 shrink-0" />
            <span>Customer photos are never displayed publicly without explicit consent and merchant approval.</span>
          </div>
        </SectionCard>

        <SectionCard title={`Saved & Submitted Visuals (${items.length})`}>
          {items.length === 0 ? (
            <EmptyState
              icon={<Images size={18} />}
              title="No gallery items yet"
              description="Save approved results from Try-On Playground or AI Model Lab to populate this product's gallery."
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {items.map((item) => (
                <div key={item.id} className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] overflow-hidden">
                  <div className="aspect-square bg-white flex items-center justify-center p-2">
                    <img src={item.imageUrl} alt="Try-on gallery item" className="max-h-full max-w-full object-contain" />
                  </div>
                  <div className="p-2.5 flex items-center justify-between gap-2 border-t border-[#E4E4E7]">
                    <StatusBadge status={item.approved ? "active" : "draft"} label={item.approved ? "Approved" : "Hidden"} />
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          updateGallery({
                            gallery_items: items.map((x) => (x.id === item.id ? { ...x, approved: !x.approved } : x)),
                          })
                        }
                        title={item.approved ? "Reject / Hide" : "Approve"}
                        className="rounded border border-[#E4E4E7] bg-white p-1 text-[#09090B] hover:bg-[#F4F4F5]"
                      >
                        <Check size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateGallery({
                            gallery_items: items.filter((x) => x.id !== item.id),
                          })
                        }
                        title="Remove"
                        className="rounded border border-[#E4E4E7] bg-white p-1 text-red-600 hover:bg-red-50"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>
    </DashboardShell>
  );
}
