import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { cn } from '@/lib/utils';

/* ------------------------------------------------------------------ */
/* Viewfluence-Network Blueprint Primitives (Recolored to Easibie #155EEF) */
/* ------------------------------------------------------------------ */

export function Shell({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'mx-auto w-full max-w-[80rem] border-x border-dashed border-zinc-800',
        className,
      )}
    >
      {children}
    </div>
  );
}

export function Node({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'absolute z-10 size-[5px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/55',
        className,
      )}
    />
  );
}

export function Pill({ icon: Icon, children }: { icon: React.ComponentType<{ className?: string }>; children: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/90 px-3.5 py-1.5 text-[0.78rem] font-semibold tracking-[-0.01em] text-zinc-200 backdrop-blur-md">
      <Icon className="size-3.5 text-[#60A5FA]" />
      {children}
    </span>
  );
}

export function ShortTag({
  variant = 'blue',
  dot = true,
  children,
  className,
}: {
  variant?: 'blue' | 'sky';
  dot?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const isBlue = variant === 'blue';
  return (
    <span
      className={cn(
        'relative inline-flex group rounded-full p-[1.8px] overflow-hidden transition-transform duration-300 hover:scale-105 select-none shrink-0',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'absolute inset-[-150%] animate-border-spin opacity-60 blur-md pointer-events-none',
          isBlue
            ? 'bg-[conic-gradient(from_0deg_at_50%_50%,#155EEF_0%,#93C5FD_25%,#60A5FA_50%,#1D4ED8_75%,#155EEF_100%)]'
            : 'bg-[conic-gradient(from_0deg_at_50%_50%,#60A5FA_0%,#DBEAFE_30%,#155EEF_60%,#3B82F6_85%,#60A5FA_100%)]',
        )}
      />
      <span
        aria-hidden="true"
        className={cn(
          'absolute inset-[-150%] animate-border-spin pointer-events-none',
          isBlue
            ? 'bg-[conic-gradient(from_0deg_at_50%_50%,#155EEF_0%,#93C5FD_25%,#60A5FA_50%,#1D4ED8_75%,#155EEF_100%)]'
            : 'bg-[conic-gradient(from_0deg_at_50%_50%,#60A5FA_0%,#DBEAFE_30%,#155EEF_60%,#3B82F6_85%,#60A5FA_100%)]',
        )}
      />
      <span
        className={cn(
          'relative z-10 inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-[0.68rem] font-extrabold uppercase tracking-[0.14em] leading-none',
          isBlue
            ? 'bg-[#090D16] text-[#93C5FD]'
            : 'bg-[#0A1224] text-[#DBEAFE]',
        )}
      >
        {dot && (
          <span
            className={cn(
              'size-1.5 rounded-full animate-pulse',
              isBlue ? 'bg-[#155EEF]' : 'bg-[#60A5FA]',
            )}
          />
        )}
        {children}
      </span>
    </span>
  );
}

export function Heading({
  top,
  bottom,
  className,
}: {
  top: string;
  bottom: string;
  className?: string;
}) {
  return (
    <h2
      className={cn(
        'font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-black leading-[1.08] tracking-[-0.03em] text-white',
        className,
      )}
    >
      <span className="block text-white">{top}</span>
      <span className="block font-editorial italic font-normal text-[#93C5FD] mt-0.5">
        {bottom}
      </span>
    </h2>
  );
}

export interface MovingBorderButtonProps {
  children: ReactNode;
  to?: string;
  search?: Record<string, string>;
  onClick?: () => void;
  variant?: 'easibie-blue' | 'sky-blue' | 'dark-glass';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  buttonClassName?: string;
  icon?: ReactNode;
}

export function MovingBorderButton({
  children,
  to,
  search,
  onClick,
  variant = 'easibie-blue',
  size = 'md',
  className,
  buttonClassName,
  icon,
}: MovingBorderButtonProps) {
  const sizeStyles =
    {
      sm: 'px-5 py-2 text-xs',
      md: 'px-7 py-3 sm:px-8 sm:py-3.5 text-sm sm:text-base',
      lg: 'px-8 py-3.5 sm:px-11 sm:py-4 text-base sm:text-lg',
    }[size] || 'px-7 py-3 sm:px-8 sm:py-3.5 text-sm sm:text-base';

  const variantStylesMap = {
    'easibie-blue': {
      conic:
        'bg-[conic-gradient(from_0deg_at_50%_50%,#155EEF_0%,#93C5FD_25%,#60A5FA_50%,#104BCC_75%,#155EEF_100%)]',
      glow: 'bg-[conic-gradient(from_0deg_at_50%_50%,#155EEF_0%,#93C5FD_25%,#60A5FA_50%,#104BCC_75%,#155EEF_100%)] opacity-75 blur-xl',
      body: 'bg-gradient-to-b from-[#2563EB] via-[#155EEF] to-[#104BCC] text-white shadow-[inset_0_1.5px_2px_rgba(255,255,255,0.45),inset_0_-2px_6px_rgba(0,0,0,0.35),0_10px_35px_rgba(21,94,239,0.5)] hover:shadow-[inset_0_2px_4px_rgba(255,255,255,0.65),0_16px_48px_rgba(21,94,239,0.7)]',
    },
    'sky-blue': {
      conic:
        'bg-[conic-gradient(from_0deg_at_50%_50%,#60A5FA_0%,#DBEAFE_30%,#155EEF_55%,#3B82F6_80%,#60A5FA_100%)]',
      glow: 'bg-[conic-gradient(from_0deg_at_50%_50%,#60A5FA_0%,#DBEAFE_30%,#155EEF_55%,#3B82F6_80%,#60A5FA_100%)] opacity-70 blur-xl',
      body: 'bg-gradient-to-b from-[#93C5FD] via-[#60A5FA] to-[#3B82F6] text-zinc-950 font-black shadow-[inset_0_1.5px_2px_rgba(255,255,255,0.75),inset_0_-2px_6px_rgba(0,0,0,0.2),0_10px_35px_rgba(96,165,250,0.45)]',
    },
    'dark-glass': {
      conic:
        'bg-[conic-gradient(from_0deg_at_50%_50%,#155EEF_0%,#60A5FA_50%,#155EEF_100%)]',
      glow: 'bg-[conic-gradient(from_0deg_at_50%_50%,#155EEF_0%,#60A5FA_50%,#155EEF_100%)] opacity-45 blur-lg',
      body: 'bg-gradient-to-b from-zinc-900 via-zinc-950 to-black text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),0_8px_25px_rgba(0,0,0,0.7)]',
    },
  };

  const currentVariantStyles = variantStylesMap[variant] || variantStylesMap['easibie-blue'];

  const inner = (
    <div
      className={cn(
        'relative inline-flex group rounded-full p-[2.2px] overflow-hidden focus:outline-none transition-transform duration-300 hover:scale-[1.03] active:scale-[0.98]',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'absolute inset-[-150%] animate-border-spin pointer-events-none',
          currentVariantStyles.glow,
        )}
      />
      <span
        aria-hidden="true"
        className={cn(
          'absolute inset-[-150%] animate-border-spin pointer-events-none',
          currentVariantStyles.conic,
        )}
      />
      <span
        className={cn(
          'relative z-10 inline-flex items-center justify-center gap-2.5 rounded-full font-bold tracking-tight cursor-pointer overflow-hidden transition-all duration-300',
          'before:absolute before:inset-0 before:-translate-x-full hover:before:translate-x-full before:bg-gradient-to-r before:from-transparent before:via-white/25 before:to-transparent before:transition-transform before:duration-700',
          sizeStyles,
          currentVariantStyles.body,
          buttonClassName,
        )}
      >
        <span className="relative z-10">{children}</span>
        {icon && (
          <span className="relative z-10 inline-flex transition-transform duration-200 group-hover:translate-x-1">
            {icon}
          </span>
        )}
      </span>
    </div>
  );

  if (to) {
    return (
      <Link to={to} search={search} className="inline-flex">
        {inner}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className="inline-flex cursor-pointer">
      {inner}
    </button>
  );
}

function useInView<T extends HTMLElement>(once = true) {
  const ref = useRef<T | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            if (once) observer.disconnect();
          } else if (!once) {
            setVisible(false);
          }
        }
      },
      { threshold: 0, rootMargin: '0px 0px -10% 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [once]);

  return { ref, visible };
}

export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const { ref, visible } = useInView<HTMLDivElement>();
  return (
    <div
      ref={ref}
      style={{
        transitionDelay: `${delay}ms`,
      }}
      className={cn(
        'transition-all duration-700 ease-out',
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4',
        className,
      )}
    >
      {children}
    </div>
  );
}

export function Counter({
  value,
  prefix = '',
  suffix = '',
  decimals = 0,
  duration = 1400,
  className,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  duration?: number;
  className?: string;
}) {
  const { ref, visible } = useInView<HTMLSpanElement>();
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!visible) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setDisplay(value);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(value * eased);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [visible, value, duration]);

  const formatted =
    decimals > 0 ? display.toFixed(decimals) : Math.round(display).toLocaleString('en-US');

  return (
    <span ref={ref} className={className}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
