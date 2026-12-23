import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { PageHeader, SectionCard, StatusBadge, EmptyState } from "@/components/dashboard/SaasPrimitives";
import { FlaskConical, Plus, Pause, Play, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard/experiments")({
  component: ExperimentLabPage,
});

interface ExperimentRecord {
  id: string;
  productId: string;
  productName: string;
  name: string;
  variantA: string;
  variantB: string;
  status: "active" | "paused" | "completed";
  createdAt: string;
}

function ExperimentLabPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState<any[]>([]);
  const [experiments, setExperiments] = useState<ExperimentRecord[]>([]);
  const [eventCounts, setEventCounts] = useState<Record<string, { views: number; clicks: number }>>({});

  const [productId, setProductId] = useState("");
  const [expName, setExpName] = useState("");
  const [variantA, setVariantA] = useState("Try On");
  const [variantB, setVariantB] = useState("See It On You");

  useEffect(() => {
    if (!user) return;
    const saved = (user.user_metadata as any)?.easibie_experiments;
    if (Array.isArray(saved)) setExperiments(saved);

    Promise.all([
      supabase.from("ar_products").select("id, product_name, views_count").eq("user_id", user.id),
      supabase.from("tryon_events" as any).select("product_id, event_type").eq("vendor_id", user.id).limit(5000),
    ]).then(([pRes, eRes]) => {
      const list = pRes.data ?? [];
      setProducts(list);
      if (list.length > 0 && !productId) setProductId(list[0].id);

      const counts: Record<string, { views: number; clicks: number }> = {};
      for (const p of list) {
        counts[p.id] = { views: p.views_count ?? 0, clicks: 0 };
      }
      for (const ev of (eRes.data as any[]) ?? []) {
        if (!counts[ev.product_id]) counts[ev.product_id] = { views: 0, clicks: 0 };
        if (ev.event_type === "tryon_button_clicked" || ev.event_type === "tryon_started") {
          counts[ev.product_id].clicks += 1;
        }
      }
      setEventCounts(counts);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const persistExperiments = async (next: ExperimentRecord[]) => {
    setExperiments(next);
    const { error } = await supabase.auth.updateUser({
      data: { easibie_experiments: next },
    });
    if (error) toast.error(error.message);
  };

  const createExperiment = async (e: React.FormEvent) => {
    e.preventDefault();
    const prod = products.find((p) => p.id === productId);
    if (!prod || !expName.trim()) return;
    const rec: ExperimentRecord = {
      id: crypto.randomUUID(),
      productId: prod.id,
      productName: prod.product_name,
      name: expName.trim(),
      variantA: variantA.trim() || "Control",
      variantB: variantB.trim() || "Variant B",
      status: "active",
      createdAt: new Date().toISOString(),
    };
    await persistExperiments([rec, ...experiments]);
    setExpName("");
    toast.success("Experiment created");
  };

  const updateStatus = async (id: string, status: ExperimentRecord["status"]) => {
    await persistExperiments(experiments.map((ex) => (ex.id === id ? { ...ex, status } : ex)));
  };

  return (
    <DashboardShell title="Experiment Lab">
      <PageHeader
        title="Try-On Experiment Lab"
        description="Configure widget copy and layout experiments. Winners are never declared below 30 real recorded impressions."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-4">
          <SectionCard title="New Experiment">
            <form onSubmit={createExperiment} className="space-y-3 text-[12.5px]">
              <label className="block">
                <span className="font-medium text-[#09090B]">Product</span>
                <select
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 py-2 text-[#09090B]"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>{p.product_name}</option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="font-medium text-[#09090B]">Experiment Name</span>
                <input
                  required
                  placeholder="e.g., CTA Copy Test"
                  value={expName}
                  onChange={(e) => setExpName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 py-2 text-[#09090B]"
                />
              </label>

              <label className="block">
                <span className="font-medium text-[#09090B]">Variant A (Control)</span>
                <input
                  value={variantA}
                  onChange={(e) => setVariantA(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 py-2 text-[#09090B]"
                />
              </label>

              <label className="block">
                <span className="font-medium text-[#09090B]">Variant B (Test)</span>
                <input
                  value={variantB}
                  onChange={(e) => setVariantB(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 py-2 text-[#09090B]"
                />
              </label>

              <button
                type="submit"
                disabled={products.length === 0}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#155EEF] px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-[#1149C7] disabled:opacity-50"
              >
                <Plus size={14} /> Create Experiment
              </button>
            </form>
          </SectionCard>
        </div>

        <div className="lg:col-span-8">
          <SectionCard title="Configured Experiments">
            {experiments.length === 0 ? (
              <EmptyState
                icon={<FlaskConical size={18} />}
                title="No experiments yet"
                description="Create an experiment on the left to track real product impressions and try-on clicks."
              />
            ) : (
              <div className="space-y-3">
                {experiments.map((ex) => {
                  const stats = eventCounts[ex.productId] ?? { views: 0, clicks: 0 };
                  const hasSufficientSample = stats.views >= 30;
                  return (
                    <div key={ex.id} className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[13.5px] font-semibold text-[#09090B]">{ex.name}</span>
                            <StatusBadge status={ex.status} />
                          </div>
                          <div className="text-[11.5px] text-[#71717A] mt-0.5">
                            {ex.productName} · A: "{ex.variantA}" vs B: "{ex.variantB}"
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {ex.status === "active" ? (
                            <button
                              type="button"
                              onClick={() => updateStatus(ex.id, "paused")}
                              className="inline-flex items-center gap-1 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1 text-[11px] font-medium text-[#09090B]"
                            >
                              <Pause size={11} /> Pause
                            </button>
                          ) : ex.status === "paused" ? (
                            <button
                              type="button"
                              onClick={() => updateStatus(ex.id, "active")}
                              className="inline-flex items-center gap-1 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1 text-[11px] font-medium text-[#09090B]"
                            >
                              <Play size={11} /> Resume
                            </button>
                          ) : null}
                          {ex.status !== "completed" && (
                            <button
                              type="button"
                              onClick={() => updateStatus(ex.id, "completed")}
                              className="inline-flex items-center gap-1 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1 text-[11px] font-medium text-[#09090B]"
                            >
                              <CheckCircle2 size={11} /> Complete
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="mt-3 pt-3 border-t border-[#E4E4E7] flex flex-wrap items-center gap-4 text-[11.5px] text-[#52525B]">
                        <span>Sample views: <strong className="text-[#09090B]">{stats.views}</strong></span>
                        <span>Try-on clicks: <strong className="text-[#09090B]">{stats.clicks}</strong></span>
                        <span className="text-[#71717A]">
                          {hasSufficientSample
                            ? "Sample threshold reached (30+ views)"
                            : `Collecting data (${Math.max(0, 30 - stats.views)} more views needed before evaluating winner)`}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </SectionCard>
        </div>
      </div>
    </DashboardShell>
  );
}
