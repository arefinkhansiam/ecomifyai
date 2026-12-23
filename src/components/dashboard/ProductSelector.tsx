import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search, Shirt } from "lucide-react";

export interface ProductSelectorItem {
  id: string;
  product_name: string;
  imageUrl?: string | null;
  category?: string | null;
  subtype?: string | null;
  price?: string | null;
  status?: string | null;
}

interface Props {
  products: ProductSelectorItem[];
  value: string;
  onChange: (id: string) => void;
  placeholder?: string;
  className?: string;
}

export function ProductSelector({
  products,
  value,
  onChange,
  placeholder = "Select a product",
  className = "",
}: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const selected = useMemo(
    () => products.find((p) => p.id === value) ?? null,
    [products, value],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.product_name.toLowerCase().includes(q) ||
        (p.category || "").toLowerCase().includes(q) ||
        (p.subtype || "").toLowerCase().includes(q),
    );
  }, [products, query]);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-3 rounded-xl border border-[#E4E4E7] bg-white px-3 py-2 text-left hover:border-[#155EEF]/60 transition-colors shadow-xs"
      >
        {selected ? (
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="w-9 h-9 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] overflow-hidden grid place-items-center shrink-0">
              {selected.imageUrl ? (
                <img src={selected.imageUrl} alt={selected.product_name} className="w-full h-full object-cover" />
              ) : (
                <Shirt size={15} className="text-[#A1A1AA]" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[13px] font-semibold text-[#09090B] truncate">
                {selected.product_name}
              </div>
              <div className="text-[11px] text-[#71717A] flex items-center gap-1.5 truncate capitalize">
                <span>{selected.subtype || selected.category || "Clothing"}</span>
                {selected.price && (
                  <>
                    <span>·</span>
                    <span className="font-semibold text-[#09090B]">{selected.price}</span>
                  </>
                )}
                {selected.status && (
                  <>
                    <span>·</span>
                    <span
                      className={
                        selected.status === "ready" || selected.status === "published"
                          ? "text-emerald-600 font-medium"
                          : "text-amber-600 font-medium"
                      }
                    >
                      {selected.status === "ready" || selected.status === "published" ? "Live" : selected.status}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        ) : (
          <span className="text-[13px] text-[#71717A]">{placeholder}</span>
        )}
        <ChevronDown
          size={15}
          className={`text-[#71717A] shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 mt-1.5 z-50 rounded-xl border border-[#E4E4E7] bg-white shadow-xl overflow-hidden min-w-[290px]">
          {products.length > 4 && (
            <div className="p-2 border-b border-[#F4F4F5] bg-[#FAFAFA]">
              <div className="relative">
                <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#71717A]" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search products..."
                  className="w-full rounded-lg border border-[#E4E4E7] bg-white pl-8 pr-3 py-1.5 text-[12px] text-[#09090B] outline-none focus:border-[#155EEF]"
                />
              </div>
            </div>
          )}

          <div className="max-h-72 overflow-y-auto divide-y divide-[#F4F4F5]">
            {filtered.length === 0 ? (
              <div className="py-6 text-center text-[12px] text-[#71717A]">
                No matching products
              </div>
            ) : (
              filtered.map((p) => {
                const isSelected = p.id === value;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onChange(p.id);
                      setOpen(false);
                      setQuery("");
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors ${
                      isSelected ? "bg-[#EEF4FF]" : "hover:bg-[#FAFAFA]"
                    }`}
                  >
                    <div className="w-10 h-10 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] overflow-hidden grid place-items-center shrink-0">
                      {p.imageUrl ? (
                        <img src={p.imageUrl} alt={p.product_name} className="w-full h-full object-cover" />
                      ) : (
                        <Shirt size={16} className="text-[#A1A1AA]" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[13px] font-semibold text-[#09090B] truncate">
                        {p.product_name}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[#71717A] capitalize">
                        <span className="rounded bg-[#F4F4F5] px-1.5 py-0.5 text-[10px] font-medium text-[#52525B]">
                          {p.subtype || p.category || "Clothing"}
                        </span>
                        {p.price && (
                          <span className="font-semibold text-[#09090B]">{p.price}</span>
                        )}
                        {p.status && (
                          <span
                            className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                              p.status === "ready" || p.status === "published"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {p.status === "ready" || p.status === "published" ? "Live" : p.status}
                          </span>
                        )}
                      </div>
                    </div>
                    {isSelected && <Check size={15} className="text-[#155EEF] shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
