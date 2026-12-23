import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { useLanguage } from "@/lib/i18n";
import { PageHeader, SectionCard, StatusBadge, EmptyState } from "@/components/dashboard/SaasPrimitives";
import { Star, Check, X, MessageSquare } from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard/reviews")({
  component: ReviewsModerationPage,
});

function ReviewsModerationPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [products, setProducts] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState<string>("all");
  const [ratingFilter, setRatingFilter] = useState<string>("all");
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const load = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("ar_products")
      .select("id, product_name, ar_customization")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    setProducts(data ?? []);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const ratingStats = useMemo(() => {
    const all: any[] = [];
    for (const p of products) {
      if (selectedId !== "all" && p.id !== selectedId) continue;
      const list = Array.isArray(p.ar_customization?.reviews) ? p.ar_customization.reviews : [];
      all.push(...list);
    }
    const counts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let sum = 0;
    let approved = 0;
    for (const r of all) {
      const star = Math.min(5, Math.max(1, Math.round(Number(r.rating || 5))));
      counts[star] = (counts[star] || 0) + 1;
      sum += star;
      if (r.status === "approved") approved += 1;
    }
    const total = all.length;
    const avg = total > 0 ? (sum / total).toFixed(1) : "—";
    return { total, approved, avg, counts };
  }, [products, selectedId]);

  const flatReviews = useMemo(() => {
    const out: Array<{ product: any; review: any }> = [];
    for (const p of products) {
      if (selectedId !== "all" && p.id !== selectedId) continue;
      const list = Array.isArray(p.ar_customization?.reviews) ? p.ar_customization.reviews : [];
      for (const r of list) {
        if (ratingFilter !== "all" && String(r.rating) !== ratingFilter) continue;
        out.push({ product: p, review: r });
      }
    }
    return out.sort((a, b) => String(b.review.createdAt).localeCompare(String(a.review.createdAt)));
  }, [products, selectedId, ratingFilter]);

  const updateReview = async (product: any, reviewId: string, patch: Record<string, any>) => {
    if (!user) return;
    const prevCust = product.ar_customization || {};
    const prevList = Array.isArray(prevCust.reviews) ? prevCust.reviews : [];
    const nextList = prevList.map((r: any) => (r.id === reviewId ? { ...r, ...patch } : r));
    const { error } = await supabase
      .from("ar_products")
      .update({ ar_customization: { ...prevCust, reviews: nextList } } as any)
      .eq("id", product.id)
      .eq("user_id", user.id);
    if (error) toast.error(error.message);
    else {
      toast.success("Review updated");
      await load();
    }
  };

  return (
    <DashboardShell title={t("nav.reviews", "Customer Reviews")}>
      <PageHeader
        title={t("reviews.title", "Customer Reviews & Moderation")}
        description={t("reviews.desc", "Approve customer reviews, moderate try-on photo attachments, and reply publicly.")}
      />

      {/* Rating Summary & Distribution */}
      <div className="mb-5 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-[#E4E4E7] bg-white p-4 flex flex-col justify-center">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">{t("reviews.avg_rating", "Average Rating")}</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-[#09090B]">{ratingStats.avg}</span>
            <span className="text-amber-500 text-sm">★★★★★</span>
          </div>
          <div className="mt-1 text-[12px] text-[#71717A]">
            {ratingStats.total} total · {ratingStats.approved} approved
          </div>
        </div>

        <div className="md:col-span-2 rounded-xl border border-[#E4E4E7] bg-white p-4 space-y-1.5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A] mb-2">{t("reviews.distribution", "Rating Distribution")}</div>
          {[5, 4, 3, 2, 1].map((star) => {
            const count = ratingStats.counts[star] || 0;
            const pct = ratingStats.total > 0 ? Math.round((count / ratingStats.total) * 100) : 0;
            return (
              <div key={star} className="flex items-center gap-2.5 text-[12px]">
                <span className="w-10 font-medium text-[#09090B]">{star} ★</span>
                <div className="flex-1 h-2 rounded-full bg-[#F4F4F5] overflow-hidden">
                  <div className="h-full rounded-full bg-[#155EEF]" style={{ width: `${pct}%` }} />
                </div>
                <span className="w-8 text-right text-[#71717A] tabular-nums">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <select
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          className="rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-[12.5px]"
        >
          <option value="all">All products</option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>{p.product_name}</option>
          ))}
        </select>

        <select
          value={ratingFilter}
          onChange={(e) => setRatingFilter(e.target.value)}
          className="rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-[12.5px]"
        >
          <option value="all">All ratings</option>
          {[5, 4, 3, 2, 1].map((r) => (
            <option key={r} value={String(r)}>{r} Stars</option>
          ))}
        </select>
      </div>

      <SectionCard title={`Submitted Reviews (${flatReviews.length})`}>
        {flatReviews.length === 0 ? (
          <EmptyState
            icon={<Star size={18} />}
            title="No customer reviews yet"
            description="Reviews submitted by shoppers inside your product try-on experiences will appear here for moderation."
          />
        ) : (
          <div className="space-y-3">
            {flatReviews.map(({ product, review }) => (
              <div key={review.id} className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[13.5px] font-semibold text-[#09090B]">{review.authorName}</span>
                      <span className="text-amber-600 text-[12px]">{"★".repeat(review.rating)}</span>
                      <StatusBadge
                        status={review.status === "approved" ? "active" : review.status === "rejected" ? "failed" : "processing"}
                        label={review.status}
                      />
                    </div>
                    <div className="text-[11px] text-[#71717A]">
                      {product.product_name} · {new Date(review.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateReview(product, review.id, { status: "approved" })}
                      className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700"
                    >
                      <Check size={11} /> Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => updateReview(product, review.id, { status: "rejected" })}
                      className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-medium text-red-700"
                    >
                      <X size={11} /> Reject
                    </button>
                  </div>
                </div>

                <p className="text-[12.5px] text-[#09090B] m-0">{review.comment}</p>

                {review.photoDataUrl && (
                  <div className="flex items-center gap-3 pt-1">
                    <img src={review.photoDataUrl} alt="Review attachment" className="h-20 w-auto rounded-lg border border-[#E4E4E7]" />
                    <button
                      type="button"
                      onClick={() => updateReview(product, review.id, { photoApproved: !review.photoApproved })}
                      className="rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1 text-[11px] font-medium"
                    >
                      {review.photoApproved ? "Hide Photo" : "Approve Photo"}
                    </button>
                  </div>
                )}

                <div className="flex items-center gap-2 pt-2 border-t border-[#E4E4E7]">
                  <MessageSquare size={13} className="text-[#71717A] shrink-0" />
                  <input
                    placeholder="Write a merchant reply…"
                    value={replyDrafts[review.id] ?? review.merchantReply ?? ""}
                    onChange={(e) => setReplyDrafts((d) => ({ ...d, [review.id]: e.target.value }))}
                    className="flex-1 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1 text-[12px]"
                  />
                  <button
                    type="button"
                    onClick={() => updateReview(product, review.id, { merchantReply: replyDrafts[review.id] ?? "" })}
                    className="rounded-md bg-[#09090B] px-3 py-1 text-[11px] font-medium text-white"
                  >
                    Save Reply
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </DashboardShell>
  );
}
