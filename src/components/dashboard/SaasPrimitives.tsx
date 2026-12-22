import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";

export function PageHeader({
  title,
  description,
  breadcrumb,
  actions,
}: {
  title: string;
  description?: string;
  breadcrumb?: Array<{ label: string; to?: string }>;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        {breadcrumb && breadcrumb.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-1.5 flex items-center gap-1 text-[12px] text-[#71717A]">
            {breadcrumb.map((item, idx) => (
              <span key={item.label} className="inline-flex items-center gap-1">
                {idx > 0 && <ChevronRight size={12} className="text-[#A1A1AA]" aria-hidden="true" />}
                {item.to ? (
                  <Link to={item.to} className="hover:text-[#09090B] transition-colors">
                    {item.label}
                  </Link>
                ) : (
                  <span className="text-[#09090B] font-medium">{item.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}
        <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[#09090B] m-0">
          {title}
        </h1>
        {description && (
          <p className="mt-1 text-[13px] text-[#71717A] m-0">{description}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}

export function MetricCard({
  label,
  value,
  sublabel,
  icon,
}: {
  label: string;
  value: string | number;
  sublabel?: string;
  icon?: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-[#E4E4E7] bg-white p-4 sm:p-5 transition-colors hover:border-[#D4D4D8]">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] font-medium text-[#71717A]">{label}</span>
        {icon && (
          <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B]">
            {icon}
          </span>
        )}
      </div>
      <div className="mt-2 text-[24px] font-semibold tracking-[-0.02em] text-[#09090B] tabular-nums">
        {value}
      </div>
      {sublabel && <p className="mt-1 text-[11px] text-[#71717A] m-0">{sublabel}</p>}
    </div>
  );
}

export function SectionCard({
  title,
  description,
  actions,
  children,
  className = "",
}: {
  title?: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-xl border border-[#E4E4E7] bg-white ${className}`}>
      {(title || actions) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E4E7] px-5 py-4">
          <div className="min-w-0">
            {title && (
              <h2 className="text-[14px] font-semibold tracking-[-0.01em] text-[#09090B] m-0">
                {title}
              </h2>
            )}
            {description && (
              <p className="mt-0.5 text-[12px] text-[#71717A] m-0">{description}</p>
            )}
          </div>
          {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
        </div>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function StatusBadge({
  status,
  label,
}: {
  status: "ready" | "published" | "active" | "processing" | "draft" | "failed" | "disabled" | string;
  label?: string;
}) {
  const s = status.toLowerCase();
  const styles =
    s === "ready" || s === "published" || s === "active" || s === "connected"
      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
      : s === "processing" || s === "queued" || s === "pending"
        ? "border-blue-200 bg-blue-50 text-blue-700"
        : s === "failed" || s === "error" || s === "disconnected"
          ? "border-red-200 bg-red-50 text-red-700"
          : "border-[#E4E4E7] bg-[#F4F4F5] text-[#52525B]";

  const dot =
    s === "ready" || s === "published" || s === "active" || s === "connected"
      ? "bg-emerald-500"
      : s === "processing" || s === "queued" || s === "pending"
        ? "bg-blue-500"
        : s === "failed" || s === "error" || s === "disconnected"
          ? "bg-red-500"
          : "bg-[#71717A]";

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium capitalize ${styles}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {label ?? status}
    </span>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#D4D4D8] bg-[#FAFAFA] px-6 py-12 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E4E4E7] bg-white text-[#52525B] shadow-xs">
        {icon}
      </div>
      <h3 className="mt-3 text-[14px] font-semibold text-[#09090B] m-0">{title}</h3>
      <p className="mt-1 max-w-sm text-[12.5px] text-[#71717A] m-0">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
