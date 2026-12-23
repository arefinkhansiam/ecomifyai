import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import QRCode from "qrcode";
import { DashboardShell } from "@/components/DashboardShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import {
  Box,
  ExternalLink,
  Trash2,
  Upload,
  Copy,
  Check,
  Settings2,
  Share2,
  Download,
  QrCode,
  Code2,
  ShoppingBag,
  Globe,
  Search,
  LayoutGrid,
  List,
  Sliders,
  Eye,
  EyeOff,
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader, MetricCard, StatusBadge, EmptyState } from "@/components/dashboard/SaasPrimitives";
import { computeProductReadiness } from "@/lib/ar/readiness";

type Product = {
  id: string;
  product_name: string;
  status: string;
  dominant_color: string;
  views_count: number;
  processing_progress: number;
  processed_image_url: string | null;
  original_image_url: string | null;
  created_at: string;
  embed_token: string | null;
  view_count?: number;
  is_public?: boolean;
  ar_mode?: string;
  ar_subtype?: string | null;
  ar_customization?: any;
};

export const Route = createFileRoute("/_authenticated/dashboard/products/")({
  component: ProductsPage,
});

function ProductsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"all" | "eyewear" | "jewellery" | "clothing" | "furniture">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "live" | "hidden">("all");
  const [sortBy, setSortBy] = useState<"newest" | "views" | "name">("newest");
  const [viewMode, setViewMode] = useState<"grid" | "list">("list");
  const [confirmDelete, setConfirmDelete] = useState<Product | null>(null);

  const load = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("ar_products")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    setItems((data ?? []) as Product[]);
    setLoading(false);
  };

  useEffect(() => {
    load();
    if (!user) return;
    const channel = supabase
      .channel(`ar_products:${user.id}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "ar_products", filter: `user_id=eq.${user.id}` }, () => load())
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleDelete = async (p: Product) => {
    await supabase.from("ar_products").delete().eq("id", p.id);
    setConfirmDelete(null);
    toast.success(`Deleted "${p.product_name}"`);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = items.filter((p) => {
      if (q && !p.product_name.toLowerCase().includes(q)) return false;
      const cat = p.ar_customization?.ar_meta?.category || p.ar_mode || "clothing";
      const normalizedCat = cat === "fashion" ? "clothing" : cat === "makeup" ? "eyewear" : cat;
      if (categoryFilter !== "all" && normalizedCat !== categoryFilter) return false;
      if (statusFilter === "live" && !p.is_public) return false;
      if (statusFilter === "hidden" && p.is_public) return false;
      return true;
    });

    if (sortBy === "views") {
      return [...list].sort((a, b) => (b.views_count ?? 0) - (a.views_count ?? 0));
    }
    if (sortBy === "name") {
      return [...list].sort((a, b) => a.product_name.localeCompare(b.product_name));
    }
    return list;
  }, [items, query, categoryFilter, statusFilter, sortBy]);

  const liveCount = useMemo(() => items.filter((p) => p.is_public).length, [items]);
  const totalViews = useMemo(
    () => items.reduce((sum, p) => sum + (p.view_count ?? p.views_count ?? 0), 0),
    [items],
  );
  const readyCount = useMemo(
    () => items.filter((p) => computeProductReadiness(p).status === "ready").length,
    [items],
  );

  return (
    <DashboardShell title="Products">
      <PageHeader
        title="Products"
        description={`${filtered.length} of ${items.length} products in your virtual try-on catalog.`}
        actions={
          <Link
            to="/dashboard/upload"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-[#1149C7] transition-colors"
          >
            <Upload size={14} /> New Product
          </Link>
        }
      />

      {items.length > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
          <MetricCard label="Total products" value={items.length} sublabel="In catalog" icon={<Box size={15} />} />
          <MetricCard label="Live on storefront" value={liveCount} sublabel="Visible to shoppers" icon={<Globe size={15} />} />
          <MetricCard label="Fully ready" value={readyCount} sublabel="100% configured" icon={<Check size={15} />} />
          <MetricCard label="Total views" value={totalViews.toLocaleString()} sublabel="Product impressions" icon={<Eye size={15} />} />
        </div>
      )}

      {/* Filter Toolbar */}
      {items.length > 0 && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E4E4E7] bg-white p-3">
          <div className="flex flex-wrap items-center gap-2 flex-1">
            <div className="relative flex-1 min-w-[200px] max-w-xs">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products…"
                className="w-full rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] pl-8 pr-3 py-1.5 text-[12.5px] text-[#09090B] outline-none focus:border-[#155EEF] focus:bg-white"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as any)}
              className="rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-[12.5px] text-[#09090B]"
            >
              <option value="all">All categories</option>
              <option value="eyewear">Eyewear</option>
              <option value="jewellery">Jewellery</option>
              <option value="clothing">Clothing</option>
              <option value="furniture">Furniture</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-[12.5px] text-[#09090B]"
            >
              <option value="all">All status</option>
              <option value="live">Live</option>
              <option value="hidden">Hidden</option>
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-[12.5px] text-[#09090B]"
            >
              <option value="newest">Newest first</option>
              <option value="views">Most views</option>
              <option value="name">Name A–Z</option>
            </select>
          </div>

          <div className="inline-flex rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              className={`rounded-md p-1.5 ${viewMode === "grid" ? "bg-white text-[#09090B] shadow-xs" : "text-[#71717A]"}`}
            >
              <LayoutGrid size={14} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="List view"
              className={`rounded-md p-1.5 ${viewMode === "list" ? "bg-white text-[#09090B] shadow-xs" : "text-[#71717A]"}`}
            >
              <List size={14} />
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-64 rounded-xl border border-[#E4E4E7] bg-white animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Box size={20} />}
          title={items.length === 0 ? "No try-on products yet" : "No matching products"}
          description={
            items.length === 0
              ? "Upload a product photo to generate a live 2D and AI Photo Try-On experience."
              : "Try clearing your search or category filters."
          }
          action={
            items.length === 0 ? (
              <Link
                to="/dashboard/upload"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-[#1149C7]"
              >
                <Upload size={14} /> Upload Product
              </Link>
            ) : undefined
          }
        />
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filtered.map((p) => (
            <ProductCard key={p.id} p={p} onRequestDelete={() => setConfirmDelete(p)} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-[#E4E4E7] bg-white divide-y divide-[#E4E4E7] overflow-hidden">
          {filtered.map((p) => (
            <ProductRow key={p.id} p={p} onRequestDelete={() => setConfirmDelete(p)} />
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-sm rounded-xl border border-[#E4E4E7] bg-white p-5 shadow-xl">
            <h3 className="text-[15px] font-semibold text-[#09090B] m-0">Delete "{confirmDelete.product_name}"?</h3>
            <p className="mt-1.5 text-[12.5px] text-[#71717A] m-0">
              This removes the product and its widget embed from your store. This action cannot be undone.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="rounded-lg border border-[#E4E4E7] bg-white px-3.5 py-2 text-[12.5px] font-medium text-[#09090B] hover:bg-[#F4F4F5]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDelete(confirmDelete)}
                className="rounded-lg bg-red-600 px-3.5 py-2 text-[12.5px] font-medium text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

function useSignedThumb(p: Product) {
  const [thumb, setThumb] = useState<string | null>(null);
  useEffect(() => {
    const path = p.processed_image_url || p.original_image_url;
    if (!path) return;
    if (/^https?:\/\//i.test(path)) {
      setThumb(path);
      return;
    }
    supabase.storage.from("product-images").createSignedUrl(path, 3600).then(({ data }) => {
      if (data?.signedUrl) setThumb(data.signedUrl);
    });
  }, [p.processed_image_url, p.original_image_url]);
  return thumb;
}

function slugify(s: string) {
  return (s || "product").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "product";
}

function getProductBadges(p: Product) {
  const readiness = computeProductReadiness(p);
  return {
    category: readiness.category,
    aiActive: readiness.aiStatus === "ready",
    liveActive: readiness.liveStatus === "ready",
    calibrated: readiness.checks.find((c) => c.key === "calibration")?.status === "complete",
    readiness,
  };
}

function ProductCard({ p, onRequestDelete }: { p: Product; onRequestDelete: () => void }) {
  const thumb = useSignedThumb(p);
  const { user } = useAuth();
  const storeSlug = useMemo(() => {
    const raw = (user?.user_metadata?.store_name || user?.user_metadata?.full_name || "store") as string;
    return slugify(raw);
  }, [user]);
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const viewerUrl = `${origin}/ar/${storeSlug}/${slugify(p.product_name)}-${p.id}`;
  const { category, aiActive, liveActive, calibrated, readiness } = getProductBadges(p);

  const togglePublic = async () => {
    const nextPub = !p.is_public;
    const { error } = await supabase.from("ar_products").update({ is_public: nextPub }).eq("id", p.id);
    if (error) toast.error(error.message);
    else toast.success(nextPub ? "Published to storefront" : "Hidden from storefront");
  };

  return (
    <div className="group rounded-xl border border-[#E4E4E7] bg-white overflow-hidden flex flex-col transition-all hover:border-[#D4D4D8] hover:shadow-sm">
      <div className="aspect-[4/3] relative bg-[#FAFAFA] border-b border-[#E4E4E7] flex items-center justify-center p-4 overflow-hidden">
        {thumb ? (
          <img
            src={thumb}
            alt={p.product_name}
            className="max-h-full max-w-full object-contain transition-transform duration-200 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex flex-col items-center gap-1.5 text-center">
            <div className="w-10 h-10 rounded-lg border border-dashed border-[#D4D4D8] bg-white flex items-center justify-center text-[#A1A1AA]">
              <Box size={18} />
            </div>
            <span className="text-[11px] text-[#71717A]">No image yet</span>
            {readiness.recommendedAction && (
              <Link
                to={readiness.recommendedAction.to}
                className="text-[11px] font-medium text-[#155EEF] hover:underline"
              >
                {readiness.recommendedAction.label} →
              </Link>
            )}
          </div>
        )}
        <div className="absolute top-2.5 left-2.5">
          <StatusBadge
            status={p.is_public ? p.status : "hidden"}
            label={p.is_public ? (p.status === "ready" ? "Live" : p.status) : "Hidden"}
          />
        </div>
        <span className="absolute top-2.5 right-2.5 rounded-md border border-[#E4E4E7] bg-white px-2 py-0.5 text-[10px] font-medium capitalize text-[#52525B]">
          {category}
        </span>
        {/* Readiness progress strip */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#E4E4E7]/70">
          <div
            className={`h-full ${readiness.status === "ready" ? "bg-emerald-500" : "bg-[#155EEF]"}`}
            style={{ width: `${readiness.score}%` }}
          />
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-[14px] font-semibold text-[#09090B] truncate m-0">
              {p.product_name}
            </h3>
            <span
              className={`shrink-0 text-[11px] font-medium ${
                readiness.status === "ready" ? "text-emerald-700" : "text-amber-700"
              }`}
            >
              {readiness.score}%
            </span>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-[#71717A]">
            <span>{(p.view_count ?? p.views_count ?? 0).toLocaleString()} views</span>
            {aiActive && <span>· AI Photo</span>}
            {liveActive && <span>· Live 2D</span>}
            {calibrated && <span>· Calibrated</span>}
          </div>
        </div>

        <div className="pt-3 border-t border-[#F4F4F5] space-y-2">
          <div className="grid grid-cols-2 gap-1.5">
            {p.status === "ready" || p.status === "published" ? (
              <a
                href={viewerUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#09090B] px-2.5 py-1.5 text-[11.5px] font-medium text-white hover:bg-[#27272A] transition-colors"
              >
                <ExternalLink size={12} /> Preview
              </a>
            ) : (
              <Link
                to="/dashboard/products/$id/customize"
                params={{ id: p.id }}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#155EEF] px-2.5 py-1.5 text-[11.5px] font-medium text-white hover:bg-[#1149C7] transition-colors"
              >
                <Settings2 size={12} /> Configure
              </Link>
            )}
            <Link
              to="/dashboard/products/$id/customize"
              params={{ id: p.id }}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-[11.5px] font-medium text-[#09090B] hover:bg-[#F4F4F5]"
            >
              <Settings2 size={12} /> Edit
            </Link>
          </div>

          <div className="flex items-center justify-end gap-1 text-[11px] text-[#71717A]">
            <div className="flex items-center gap-1">
              {(p.status === "ready" || p.status === "published") && (
                <ShareDialog product={p} viewerUrl={viewerUrl} />
              )}
              <button
                type="button"
                onClick={togglePublic}
                title={p.is_public ? "Hide from storefront" : "Show on storefront"}
                aria-label={p.is_public ? "Hide from storefront" : "Show on storefront"}
                className="rounded-lg border border-[#E4E4E7] bg-white p-1.5 text-[#52525B] hover:bg-[#F4F4F5]"
              >
                {p.is_public ? <Eye size={12} /> : <EyeOff size={12} />}
              </button>
              <button
                type="button"
                onClick={onRequestDelete}
                title="Delete product"
                aria-label="Delete product"
                className="rounded-lg border border-[#E4E4E7] bg-white p-1.5 text-red-600 hover:bg-red-50"
              >
                <Trash2 size={12} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProductRow({ p, onRequestDelete }: { p: Product; onRequestDelete: () => void }) {
  const thumb = useSignedThumb(p);
  const { user } = useAuth();
  const storeSlug = useMemo(() => {
    const raw = (user?.user_metadata?.store_name || user?.user_metadata?.full_name || "store") as string;
    return slugify(raw);
  }, [user]);
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const viewerUrl = `${origin}/ar/${storeSlug}/${slugify(p.product_name)}-${p.id}`;
  const { category, aiActive, liveActive, readiness } = getProductBadges(p);

  const togglePublic = async () => {
    const nextPub = !p.is_public;
    const { error } = await supabase.from("ar_products").update({ is_public: nextPub }).eq("id", p.id);
    if (error) toast.error(error.message);
    else toast.success(nextPub ? "Published to storefront" : "Hidden from storefront");
  };

  const modes = [aiActive ? "AI Photo" : null, liveActive ? "Live 2D" : null].filter(Boolean).join(" + ");
  const views = (p.view_count ?? p.views_count ?? 0).toLocaleString();

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 hover:bg-[#FAFAFA] transition-colors">
      <div className="flex items-center gap-3.5 min-w-0">
        <div className="w-11 h-11 rounded-full border border-[#E4E4E7] bg-[#FAFAFA] flex items-center justify-center overflow-hidden shrink-0">
          {thumb ? (
            <img src={thumb} alt={p.product_name} className="h-full w-full object-cover" />
          ) : (
            <Box size={16} className="text-[#A1A1AA]" />
          )}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[13.5px] font-semibold text-[#09090B] truncate">
              {p.product_name}
            </span>
            <StatusBadge
              status={p.is_public ? p.status : "hidden"}
              label={p.is_public ? (p.status === "ready" ? "Live" : p.status) : "Hidden"}
            />
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11.5px] text-[#71717A]">
            <span className="capitalize">{category}{p.ar_subtype ? ` · ${p.ar_subtype}` : ""}</span>
            {modes && <span>· {modes}</span>}
            <span>· {views} views</span>
            <span className={readiness.status === "ready" ? "text-emerald-700 font-medium" : "text-amber-700 font-medium"}>
              · {readiness.score}% ready
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 sm:shrink-0">
        {p.status === "ready" || p.status === "published" ? (
          <a
            href={viewerUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#09090B] px-3 py-1.5 text-[11.5px] font-medium text-white hover:bg-[#27272A] transition-colors"
          >
            <ExternalLink size={12} /> Preview
          </a>
        ) : (
          <Link
            to="/dashboard/products/$id/customize"
            params={{ id: p.id }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-3 py-1.5 text-[11.5px] font-medium text-white hover:bg-[#1149C7] transition-colors"
          >
            <Settings2 size={12} /> Configure
          </Link>
        )}
        <Link
          to="/dashboard/products/$id/customize"
          params={{ id: p.id }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-[11.5px] font-medium text-[#09090B] hover:bg-[#F4F4F5] transition-colors"
        >
          <Settings2 size={12} /> Edit
        </Link>
        {(p.status === "ready" || p.status === "published") && (
          <ShareDialog product={p} viewerUrl={viewerUrl} />
        )}
        <button
          type="button"
          onClick={togglePublic}
          title={p.is_public ? "Hide from storefront" : "Show on storefront"}
          aria-label={p.is_public ? "Hide from storefront" : "Show on storefront"}
          className="rounded-lg border border-[#E4E4E7] bg-white p-1.5 text-[#52525B] hover:bg-[#F4F4F5] transition-colors"
        >
          {p.is_public ? <Eye size={13} /> : <EyeOff size={13} />}
        </button>
        <button
          type="button"
          onClick={onRequestDelete}
          title="Delete product"
          aria-label="Delete product"
          className="rounded-lg border border-[#E4E4E7] bg-white p-1.5 text-red-600 hover:bg-red-50 transition-colors"
        >
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  );
}

function ShareDialog({ product, viewerUrl }: { product: Product; viewerUrl: string }) {
  const [open, setOpen] = useState(false);
  const [qr, setQr] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    QRCode.toDataURL(viewerUrl, { width: 480, margin: 1, color: { dark: "#09090B", light: "#FFFFFF" } }).then(setQr);
  }, [open, viewerUrl]);

  const snippets = useMemo(() => {
    const universal = `<!-- Easibie Try-On -->\n<script src="${typeof window !== "undefined" ? window.location.origin : ""}/widget.js" data-product-id="${product.id}" async></script>`;
    const shopify = `{% comment %} Easibie Try-On {% endcomment %}\n<div class="easibie-tryon" data-product-handle="{{ product.handle }}">\n  <script src="${typeof window !== "undefined" ? window.location.origin : ""}/widget.js"\n          data-product-id="${product.id}"\n          data-shopify-product="{{ product.id }}" async></script>\n</div>`;
    const iframe = `<iframe src="${viewerUrl}" width="100%" height="640" style="border:0;border-radius:12px" allow="camera" allowfullscreen></iframe>`;
    return { universal, shopify, iframe, wordpress: universal };
  }, [product.id, viewerUrl]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          className="inline-flex items-center justify-center rounded-lg border border-[#E4E4E7] bg-white p-1.5 text-[#09090B] hover:bg-[#F4F4F5]"
          title="Share & Embed"
        >
          <Share2 size={12} />
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-lg bg-white text-[#09090B] border border-[#E4E4E7]">
        <DialogHeader>
          <DialogTitle className="text-[16px] font-semibold">Share & Embed — {product.product_name}</DialogTitle>
        </DialogHeader>
        <Tabs defaultValue="link" className="mt-2">
          <TabsList className="grid grid-cols-5 w-full">
            <TabsTrigger value="link">Link</TabsTrigger>
            <TabsTrigger value="qr"><QrCode size={13} /></TabsTrigger>
            <TabsTrigger value="shopify"><ShoppingBag size={13} /></TabsTrigger>
            <TabsTrigger value="html"><Code2 size={13} /></TabsTrigger>
            <TabsTrigger value="wp"><Globe size={13} /></TabsTrigger>
          </TabsList>
          <TabsContent value="link" className="space-y-3 pt-3">
            <p className="text-[12px] text-[#71717A] m-0">Direct Try-On link for shoppers and QR campaigns.</p>
            <CopyRow value={viewerUrl} />
          </TabsContent>
          <TabsContent value="qr" className="space-y-3 pt-3 text-center">
            {qr && <img src={qr} alt="QR Code" className="mx-auto w-44 h-44 rounded-lg border border-[#E4E4E7] p-2" />}
            {qr && (
              <a
                href={qr}
                download={`${slugify(product.product_name)}-qr.png`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-3.5 py-2 text-[12px] font-medium text-white"
              >
                <Download size={13} /> Download QR
              </a>
            )}
          </TabsContent>
          <TabsContent value="shopify" className="space-y-2 pt-3">
            <CopyBlock value={snippets.shopify} />
          </TabsContent>
          <TabsContent value="html" className="space-y-2 pt-3">
            <CopyBlock value={snippets.universal} />
            <CopyBlock value={snippets.iframe} />
          </TabsContent>
          <TabsContent value="wp" className="space-y-2 pt-3">
            <CopyBlock value={snippets.wordpress} />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

function CopyRow({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-center gap-2 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2">
      <input readOnly value={value} className="flex-1 bg-transparent text-[12px] font-mono outline-none text-[#09090B]" />
      <button
        type="button"
        onClick={() => {
          navigator.clipboard.writeText(value);
          setCopied(true);
          toast.success("Copied");
          setTimeout(() => setCopied(false), 1500);
        }}
        className="inline-flex items-center gap-1 rounded-md bg-[#09090B] px-2.5 py-1 text-[11px] font-medium text-white"
      >
        {copied ? <Check size={12} /> : <Copy size={12} />} {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

function CopyBlock({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="relative rounded-lg border border-[#E4E4E7] bg-[#09090B] p-3 text-[#FAFAFA]">
      <pre className="text-[11px] font-mono overflow-x-auto whitespace-pre-wrap m-0 pr-16">{value}</pre>
      <button
        type="button"
        onClick={() => {
          navigator.clipboard.writeText(value);
          setCopied(true);
          toast.success("Copied");
          setTimeout(() => setCopied(false), 1500);
        }}
        className="absolute top-2 right-2 rounded-md bg-white/15 px-2 py-1 text-[10.5px] font-medium text-white hover:bg-white/25"
      >
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}
