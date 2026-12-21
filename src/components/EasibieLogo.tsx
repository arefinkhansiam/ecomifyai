import { Link } from "@tanstack/react-router";

interface EasibieLogoProps {
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  showText?: boolean;
  showSubtitle?: boolean;
  textColor?: string;
  className?: string;
  linkTo?: string | null;
}

export function EasibieIcon({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={`${className} shrink-0`}
    >
      <defs>
        <linearGradient id="easibie-saas-grad" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#155EEF" />
          <stop offset="100%" stopColor="#0647D9" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="8" fill="url(#easibie-saas-grad)" />
      <rect x="0.5" y="0.5" width="31" height="31" rx="7.5" stroke="#FFFFFF" strokeOpacity="0.16" />
      <path
        d="M9.5 9.5H22.5V13H13.25V14.75H20.5V17.75H13.25V19.5H22.5V23H9.5V9.5Z"
        fill="#FFFFFF"
      />
      <circle cx="22" cy="16.25" r="1.5" fill="#93C5FD" />
    </svg>
  );
}

export function EasibieLogo({
  size = "md",
  showText = true,
  showSubtitle = false,
  textColor = "text-ink",
  className = "",
  linkTo = "/",
}: EasibieLogoProps) {
  const sizeMap = {
    xs: { box: "w-6 h-6", text: "text-[14px]", sub: "text-[9px]" },
    sm: { box: "w-7 h-7", text: "text-[16px]", sub: "text-[10px]" },
    md: { box: "w-8 h-8", text: "text-[18px]", sub: "text-[11px]" },
    lg: { box: "w-10 h-10", text: "text-[22px]", sub: "text-[12px]" },
    xl: { box: "w-12 h-12", text: "text-[26px]", sub: "text-[13px]" },
  };

  const s = sizeMap[size] || sizeMap.md;

  const content = (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <EasibieIcon className={s.box} />
      {showText && (
        <div className="flex flex-col leading-none">
          <span className={`${s.text} font-bold tracking-tight ${textColor}`}>
            Easibie
          </span>
          {showSubtitle && (
            <span className={`${s.sub} text-[#737373] font-medium tracking-wide uppercase mt-0.5`}>
              Virtual Try-On
            </span>
          )}
        </div>
      )}
    </div>
  );

  if (linkTo) {
    return (
      <Link to={linkTo} className="inline-flex items-center hover:opacity-95 transition-opacity">
        {content}
      </Link>
    );
  }

  return content;
}
