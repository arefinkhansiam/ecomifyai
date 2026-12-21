import type { ReactNode } from "react";

interface SkyBackdropProps {
  children?: ReactNode;
  className?: string;
  scrim?: boolean;
}

/**
 * Cobalt atmospheric sky and cloud backdrop matching the reference hero, pricing, and CTA bands.
 */
export function SkyBackdrop({ children, className = "", scrim = false }: SkyBackdropProps) {
  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{
        background:
          "linear-gradient(180deg, #0647D9 0%, #155EEF 42%, #3B82F6 78%, #60A5FA 100%)",
      }}
    >
      {/* Soft atmospheric cloud layers */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full opacity-55 blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0) 70%)" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 right-[-6%] h-96 w-96 rounded-full opacity-45 blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(255,255,255,0.75) 0%, rgba(255,255,255,0) 72%)" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 left-[18%] h-72 w-[36rem] rounded-full opacity-50 blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(255,255,255,0.82) 0%, rgba(255,255,255,0) 72%)" }}
      />
      {scrim && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 70% 50% at 50% 18%, rgba(6, 71, 217, 0.55) 0%, rgba(6, 71, 217, 0.15) 65%, transparent 100%)",
          }}
        />
      )}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
