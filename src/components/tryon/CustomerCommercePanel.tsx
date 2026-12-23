import { useEffect, useState } from "react";
import { Ruler, ShoppingBag, Star, Trash2, ExternalLink, AlertTriangle, CheckCircle2, X } from "lucide-react";
import { toast } from "sonner";
import {
  evaluateSizeGuard,
  recommendSmartSize,
  type CustomerSizeProfile,
  type FitPreference,
  type ProductSizeChart,
} from "@/lib/commerce/smart-size";
import { validateSafeProductUrl } from "@/lib/commerce/upsell";

const PROFILE_STORAGE_KEY = "easibie_customer_size_profile_v1";

interface CustomerCommercePanelProps {
  open: boolean;
  initialTab?: "size" | "mix_match" | "reviews";
  onClose: () => void;
  productId: string;
  productName: string;
  category: string;
  sizeChart?: ProductSizeChart | null;
  sizeGuardEnabled?: boolean;
  destinationUrl?: string | null;
  tryOnResultUrl?: string | null;
  onLogEvent?: (eventType: string, metadata?: Record<string, unknown>) => void;
}

export function CustomerCommercePanel({
  open,
  initialTab = "size",
  onClose,
  productId,
  productName,
  category,
  sizeChart,
  sizeGuardEnabled = true,
  destinationUrl,
  tryOnResultUrl,
  onLogEvent,
}: CustomerCommercePanelProps) {
  const [tab, setTab] = useState<"size" | "mix_match" | "reviews">(initialTab);
  useEffect(() => {
    setTab(initialTab);
  }, [initialTab, open]);

  // Smart Size state
  const [profile, setProfile] = useState<CustomerSizeProfile>({
    preferredFit: "regular",
    consentSaved: false,
  });
  const [selectedSize, setSelectedSize] = useState<string>(sizeChart?.rows?.[0]?.size ?? "M");
  const [consentSave, setConsentSave] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setProfile(parsed);
        setConsentSave(true);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const recommendation = sizeChart ? recommendSmartSize(profile, sizeChart) : null;
  const sizeGuard = sizeChart && sizeGuardEnabled ? evaluateSizeGuard(selectedSize, profile, sizeChart) : null;

  const saveProfileLocally = () => {
    if (!consentSave) {
      toast.error("Check the consent box to save your measurements locally.");
      return;
    }
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify({ ...profile, consentSaved: true }));
      toast.success("Size profile saved on this device");
      onLogEvent?.("smart_size_used", { recommendedSize: recommendation?.recommendedSize });
    } catch {
      toast.error("Could not save profile");
    }
  };

  const deleteSavedProfile = () => {
    try {
      localStorage.removeItem(PROFILE_STORAGE_KEY);
      setProfile({ preferredFit: "regular", consentSaved: false });
      setConsentSave(false);
      toast.success("Saved size profile deleted");
    } catch {
      // Ignore
    }
  };

  // Mix & Match / Upsell state
  const [recs, setRecs] = useState<any[]>([]);
  const [recsHeading, setRecsHeading] = useState("Complete Your Look");
  const [loadingRecs, setLoadingRecs] = useState(false);

  useEffect(() => {
    if (!open || tab !== "mix_match") return;
    setLoadingRecs(true);
    fetch(`/api/public/product-recommendations?productId=${productId}`)
      .then((r) => r.json())
      .then((d) => {
        setRecs(Array.isArray(d.recommendations) ? d.recommendations : []);
        if (d.heading) setRecsHeading(d.heading);
      })
      .catch(() => setRecs([]))
      .finally(() => setLoadingRecs(false));
  }, [open, tab, productId]);

  // Reviews state
  const [reviews, setReviews] = useState<any[]>([]);
  const [avgRating, setAvgRating] = useState<number | null>(null);
  const [authorName, setAuthorName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [fitFeedback, setFitFeedback] = useState<"runs_small" | "true_to_size" | "runs_large" | "n_a">("true_to_size");
  const [attachTryOn, setAttachTryOn] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (!open || tab !== "reviews") return;
    fetch(`/api/public/reviews?productId=${productId}`)
      .then((r) => r.json())
      .then((d) => {
        setReviews(Array.isArray(d.reviews) ? d.reviews : []);
        setAvgRating(d.averageRating ?? null);
      })
      .catch(() => setReviews([]));
  }, [open, tab, productId]);

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !comment.trim() || submittingReview) return;
    setSubmittingReview(true);
    try {
      const res = await fetch("/api/public/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          authorName: authorName.trim(),
          rating,
          comment: comment.trim(),
          fitFeedback: category === "clothing" ? fitFeedback : "n_a",
          selectedSize: sizeChart ? selectedSize : undefined,
          consentPhoto: attachTryOn && !!tryOnResultUrl,
          photoDataUrl: attachTryOn && tryOnResultUrl ? tryOnResultUrl : null,
        }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d?.error || "Failed to submit review");
      toast.success("Review submitted for merchant approval");
      onLogEvent?.("review_submitted", { rating });
      setAuthorName("");
      setComment("");
      setAttachTryOn(false);
    } catch (err: any) {
      toast.error(err?.message || "Could not submit review");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (!open) return null;

  const safeDest = validateSafeProductUrl(destinationUrl);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4">
      <div className="w-full sm:max-w-lg max-h-[88vh] rounded-t-2xl sm:rounded-2xl bg-white text-[#09090B] border border-[#E4E4E7] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E4E4E7]">
          <div className="min-w-0">
            <div className="text-[14px] font-semibold truncate">{productName}</div>
            {safeDest && (
              <a
                href={safeDest}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onLogEvent?.("product_link_click", { url: safeDest })}
                className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#155EEF] hover:underline"
              >
                View Product Page <ExternalLink size={11} />
              </a>
            )}
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-[#71717A] hover:bg-[#F4F4F5]">
            <X size={16} />
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-3 border-b border-[#E4E4E7] bg-[#FAFAFA] text-[12px] font-medium">
          <button
            type="button"
            onClick={() => setTab("size")}
            className={`py-2.5 flex items-center justify-center gap-1.5 border-b-2 ${
              tab === "size" ? "border-[#155EEF] text-[#09090B] bg-white" : "border-transparent text-[#71717A]"
            }`}
          >
            <Ruler size={13} /> Smart Size
          </button>
          <button
            type="button"
            onClick={() => setTab("mix_match")}
            className={`py-2.5 flex items-center justify-center gap-1.5 border-b-2 ${
              tab === "mix_match" ? "border-[#155EEF] text-[#09090B] bg-white" : "border-transparent text-[#71717A]"
            }`}
          >
            <ShoppingBag size={13} /> Mix & Match
          </button>
          <button
            type="button"
            onClick={() => setTab("reviews")}
            className={`py-2.5 flex items-center justify-center gap-1.5 border-b-2 ${
              tab === "reviews" ? "border-[#155EEF] text-[#09090B] bg-white" : "border-transparent text-[#71717A]"
            }`}
          >
            <Star size={13} /> Reviews
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-[12.5px]">
          {tab === "size" && (
            <>
              {!sizeChart || sizeChart.rows.length === 0 ? (
                <p className="text-[#71717A] m-0">
                  This merchant has not configured a size chart for this product yet.
                </p>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-2.5">
                    <label className="block">
                      <span className="text-[#52525B]">Height (cm)</span>
                      <input
                        type="number"
                        placeholder="e.g. 175"
                        value={profile.heightCm ?? ""}
                        onChange={(e) => setProfile((p) => ({ ...p, heightCm: e.target.value ? Number(e.target.value) : undefined }))}
                        className="mt-1 w-full rounded-lg border border-[#E4E4E7] px-2.5 py-1.5"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[#52525B]">Weight (kg, optional)</span>
                      <input
                        type="number"
                        placeholder="e.g. 70"
                        value={profile.weightKg ?? ""}
                        onChange={(e) => setProfile((p) => ({ ...p, weightKg: e.target.value ? Number(e.target.value) : undefined }))}
                        className="mt-1 w-full rounded-lg border border-[#E4E4E7] px-2.5 py-1.5"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[#52525B]">Chest (cm)</span>
                      <input
                        type="number"
                        value={profile.chestCm ?? ""}
                        onChange={(e) => setProfile((p) => ({ ...p, chestCm: e.target.value ? Number(e.target.value) : undefined }))}
                        className="mt-1 w-full rounded-lg border border-[#E4E4E7] px-2.5 py-1.5"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[#52525B]">Waist (cm)</span>
                      <input
                        type="number"
                        value={profile.waistCm ?? ""}
                        onChange={(e) => setProfile((p) => ({ ...p, waistCm: e.target.value ? Number(e.target.value) : undefined }))}
                        className="mt-1 w-full rounded-lg border border-[#E4E4E7] px-2.5 py-1.5"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[#52525B]">Hips (cm)</span>
                      <input
                        type="number"
                        value={profile.hipsCm ?? ""}
                        onChange={(e) => setProfile((p) => ({ ...p, hipsCm: e.target.value ? Number(e.target.value) : undefined }))}
                        className="mt-1 w-full rounded-lg border border-[#E4E4E7] px-2.5 py-1.5"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[#52525B]">Preferred Fit</span>
                      <select
                        value={profile.preferredFit}
                        onChange={(e) => setProfile((p) => ({ ...p, preferredFit: e.target.value as FitPreference }))}
                        className="mt-1 w-full rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1.5"
                      >
                        <option value="slim">Slim</option>
                        <option value="regular">Regular</option>
                        <option value="oversized">Oversized</option>
                      </select>
                    </label>
                  </div>

                  {recommendation && (
                    <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-3.5 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[14px]">
                          Recommended Size: <span className="text-[#155EEF]">{recommendation.recommendedSize}</span>
                        </span>
                        <span className="rounded-full border border-[#E4E4E7] bg-white px-2 py-0.5 text-[10.5px] font-medium capitalize">
                          {recommendation.confidence} confidence
                        </span>
                      </div>
                      <div className="text-[#52525B]">
                        {recommendation.fitPrediction}
                        {recommendation.alternativeSize ? ` · Alternative: ${recommendation.alternativeSize}` : ""}
                      </div>
                      <p className="text-[11.5px] text-[#71717A] m-0">{recommendation.explanation}</p>
                    </div>
                  )}

                  {/* Size Guard */}
                  {sizeGuardEnabled && (
                    <div className="rounded-xl border border-[#E4E4E7] p-3.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#09090B]">Smart Size Guard</span>
                        <select
                          value={selectedSize}
                          onChange={(e) => {
                            setSelectedSize(e.target.value);
                            const nextGuard = evaluateSizeGuard(e.target.value, profile, sizeChart);
                            if (nextGuard.status === "warning") {
                              onLogEvent?.("size_guard_warning", { selectedSize: e.target.value });
                            }
                          }}
                          className="rounded-md border border-[#E4E4E7] bg-white px-2 py-1 text-[12px]"
                        >
                          {sizeChart.rows.map((r) => (
                            <option key={r.size} value={r.size}>Check Size {r.size}</option>
                          ))}
                        </select>
                      </div>
                      {sizeGuard && (
                        <div className={`flex items-start gap-2 text-[12px] ${sizeGuard.status === "warning" ? "text-amber-700" : "text-emerald-700"}`}>
                          {sizeGuard.status === "warning" ? (
                            <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                          ) : (
                            <CheckCircle2 size={14} className="shrink-0 mt-0.5" />
                          )}
                          <div>
                            {sizeGuard.warnings.map((w, i) => <div key={i}>{w}</div>)}
                            <div>{sizeGuard.explanation}</div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Consent-based Profile Persistence */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F4F4F5]">
                    <label className="inline-flex items-center gap-2 text-[11.5px] text-[#52525B] cursor-pointer">
                      <input type="checkbox" checked={consentSave} onChange={(e) => setConsentSave(e.target.checked)} />
                      Save measurements on this device
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={saveProfileLocally}
                        className="rounded-lg bg-[#09090B] px-3 py-1.5 text-[11.5px] font-medium text-white"
                      >
                        Save Profile
                      </button>
                      <button
                        type="button"
                        onClick={deleteSavedProfile}
                        title="Delete saved profile"
                        className="rounded-lg border border-[#E4E4E7] p-1.5 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {tab === "mix_match" && (
            <div className="space-y-3">
              <div className="font-semibold text-[#09090B]">{recsHeading}</div>
              {loadingRecs ? (
                <div className="py-8 text-center text-[#71717A]">Loading same-store recommendations…</div>
              ) : recs.length === 0 ? (
                <p className="text-[#71717A] m-0">No complementary products configured for this item yet.</p>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {recs.map((item) => (
                    <div key={item.id} className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-2.5 flex flex-col">
                      <div className="aspect-square rounded-lg bg-white flex items-center justify-center p-2 overflow-hidden">
                        {item.imageUrl ? (
                          <img src={item.imageUrl} alt={item.name} className="max-h-full max-w-full object-contain" />
                        ) : (
                          <ShoppingBag size={20} className="text-[#A1A1AA]" />
                        )}
                      </div>
                      <div className="mt-2 font-medium text-[#09090B] truncate">{item.name}</div>
                      <div className="text-[11px] text-[#71717A]">
                        {item.price ? item.price : item.matchReason}
                      </div>
                      <div className="mt-2 flex gap-1.5">
                        <a
                          href={item.tryOnUrl}
                          onClick={() => onLogEvent?.("mix_match_click", { targetProductId: item.id })}
                          className="flex-1 text-center rounded-md bg-[#155EEF] px-2 py-1 text-[11px] font-medium text-white"
                        >
                          Try On
                        </a>
                        {item.destinationUrl && (
                          <a
                            href={item.destinationUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => onLogEvent?.("upsell_click", { targetProductId: item.id })}
                            className="rounded-md border border-[#E4E4E7] bg-white px-2 py-1 text-[11px] font-medium text-[#09090B]"
                          >
                            Shop
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "reviews" && (
            <div className="space-y-4">
              {avgRating !== null && (
                <div className="flex items-center gap-2 text-[13px] font-semibold">
                  <Star size={15} className="text-amber-500 fill-amber-500" />
                  <span>{avgRating} / 5.0</span>
                  <span className="text-[#71717A] font-normal">({reviews.length} approved reviews)</span>
                </div>
              )}

              <form onSubmit={submitReview} className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-3.5 space-y-2.5">
                <div className="font-semibold text-[#09090B]">Write a Review</div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    required
                    placeholder="Your name"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    className="rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1.5"
                  />
                  <select
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1.5"
                  >
                    {[5, 4, 3, 2, 1].map((r) => (
                      <option key={r} value={r}>{r} Stars</option>
                    ))}
                  </select>
                </div>
                {category === "clothing" && (
                  <select
                    value={fitFeedback}
                    onChange={(e) => setFitFeedback(e.target.value as any)}
                    className="w-full rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1.5"
                  >
                    <option value="runs_small">Fit: Runs small</option>
                    <option value="true_to_size">Fit: True to size</option>
                    <option value="runs_large">Fit: Runs large</option>
                  </select>
                )}
                <textarea
                  required
                  rows={2}
                  placeholder="Share your experience…"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1.5"
                />
                {tryOnResultUrl && (
                  <label className="flex items-center gap-2 text-[11.5px] text-[#52525B] cursor-pointer">
                    <input type="checkbox" checked={attachTryOn} onChange={(e) => setAttachTryOn(e.target.checked)} />
                    Attach my AI Try-On photo (requires merchant approval before public display)
                  </label>
                )}
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="rounded-lg bg-[#09090B] px-3.5 py-1.5 text-[12px] font-medium text-white disabled:opacity-50"
                >
                  {submittingReview ? "Submitting…" : "Submit Review"}
                </button>
              </form>

              <div className="space-y-2.5">
                {reviews.length === 0 ? (
                  <p className="text-[#71717A] m-0">No approved reviews yet.</p>
                ) : (
                  reviews.map((rev) => (
                    <div key={rev.id} className="rounded-xl border border-[#E4E4E7] p-3 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#09090B]">{rev.authorName}</span>
                        <span className="text-[11px] text-amber-600 font-medium">{"★".repeat(rev.rating)}</span>
                      </div>
                      <p className="text-[#52525B] m-0">{rev.comment}</p>
                      {rev.fitFeedback && rev.fitFeedback !== "n_a" && (
                        <div className="text-[11px] text-[#71717A] capitalize">
                          Fit: {rev.fitFeedback.replaceAll("_", " ")}
                        </div>
                      )}
                      {rev.photoUrl && (
                        <img src={rev.photoUrl} alt="Customer try-on" className="mt-2 h-24 w-auto rounded-lg border border-[#E4E4E7]" />
                      )}
                      {rev.merchantReply && (
                        <div className="mt-2 rounded-lg bg-[#FAFAFA] border border-[#E4E4E7] p-2 text-[11.5px]">
                          <strong>Merchant reply:</strong> {rev.merchantReply}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
