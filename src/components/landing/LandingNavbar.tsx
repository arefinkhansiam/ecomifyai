import { useState, useEffect, useRef } from 'react';
import { Link } from '@tanstack/react-router';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown,
  Menu,
  X,
  ArrowRight,
  Sparkles,
  Ruler,
  ShieldCheck,
  Table2,
  Layers,
  Wrench,
  BookOpen,
  FileText,
  HelpCircle,
  Mail,
  LayoutGrid,
} from 'lucide-react';
import { EasibieLogo } from '@/components/EasibieLogo';
import { useAuth } from '@/lib/use-auth';
import { MovingBorderButton } from '@/components/landing/BlueprintPrimitives';
import { cn } from '@/lib/utils';

const PRODUCT_LINKS = [
  {
    label: 'Platform Overview',
    description: 'AI Photo Try-On, sizing, and utility tools',
    to: '/product',
    icon: LayoutGrid,
  },
  {
    label: 'AI Photo Try-On',
    description: 'Preview clothing on shopper photos',
    to: '/product/ai-photo-try-on',
    icon: Sparkles,
  },
  {
    label: 'Smart Size',
    description: 'Chart-backed size recommendations',
    to: '/product/smart-size',
    icon: Ruler,
  },
  {
    label: 'Size Guard',
    description: 'Pre-checkout fit guidance',
    to: '/product/size-guard',
    icon: ShieldCheck,
  },
  {
    label: 'Size Chart Management',
    description: 'Paste, upload, or edit size charts',
    to: '/product/size-chart-management',
    icon: Table2,
  },
  {
    label: 'Complete Your Look',
    description: 'Catalog outfit recommendations',
    to: '/product/complete-your-look',
    icon: Layers,
  },
  {
    label: 'E-commerce Utility Tools',
    description: 'Profit & margin tools for stores',
    to: '/product/utility-tools',
    icon: Wrench,
  },
] as const;

const RESOURCE_LINKS = [
  {
    label: 'Resources Hub',
    description: 'Playbooks and sizing guides',
    to: '/resources',
    icon: BookOpen,
  },
  {
    label: 'Blog',
    description: 'AI try-on & fit insights',
    to: '/resources/blog',
    icon: FileText,
  },
  {
    label: 'Guides',
    description: 'Step-by-step setup workflows',
    to: '/resources/guides',
    icon: BookOpen,
  },
  {
    label: 'Help Center',
    description: 'Credits, plans, and store setup',
    to: '/help',
    icon: HelpCircle,
  },
  {
    label: 'Contact',
    description: 'Reach the Easibie team',
    to: '/contact',
    icon: Mail,
  },
] as const;

export function LandingNavbar() {
  const { user } = useAuth();
  const [openMenu, setOpenMenu] = useState<'product' | 'resources' | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<'product' | 'resources' | null>('product');
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const closeAll = () => {
    setOpenMenu(null);
    setMobileOpen(false);
  };

  return (
    <header
      ref={navRef}
      className="fixed inset-x-0 top-3 sm:top-4 z-50 px-3 sm:px-6 pointer-events-none transition-all duration-500"
    >
      <div
        className={cn(
          'pointer-events-auto relative mx-auto flex w-full items-center justify-between transition-all duration-500',
          'h-14 sm:h-[3.85rem] rounded-full',
          'border border-slate-200/90 bg-white/90 backdrop-blur-2xl',
          'shadow-[0_12px_36px_rgba(16,24,40,0.08)]',
          'px-4 sm:px-6',
          scrolled ? 'max-w-5xl border-slate-300/90 bg-white/95' : 'max-w-[74rem]',
        )}
      >
        <div className="flex items-center gap-6 sm:gap-8">
          <Link to="/" onClick={closeAll} aria-label="Easibie Home" className="shrink-0">
            <EasibieLogo size="sm" />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main Navigation">
            <div
              className="relative"
              onMouseEnter={() => setOpenMenu('product')}
              onMouseLeave={() => setOpenMenu(null)}
            >
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === 'product' ? null : 'product')}
                aria-expanded={openMenu === 'product'}
                aria-haspopup="menu"
                className={cn(
                  'flex items-center gap-1 text-[13px] font-bold tracking-[-0.015em] px-3.5 py-1.5 rounded-full transition-all cursor-pointer',
                  openMenu === 'product'
                    ? 'bg-[#EEF4FF] text-[#155EEF]'
                    : 'text-[#344054] hover:text-[#101828] hover:bg-slate-100',
                )}
              >
                <span>Product</span>
                <ChevronDown
                  className={cn(
                    'size-3 transition-transform',
                    openMenu === 'product' ? 'rotate-180 text-[#155EEF]' : 'text-slate-400',
                  )}
                />
              </button>

              <AnimatePresence>
                {openMenu === 'product' && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.15 }}
                    role="menu"
                    className="absolute left-0 top-full pt-3 w-[520px]"
                  >
                    <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-[0_24px_60px_rgba(16,24,40,0.12)] grid grid-cols-2 gap-1.5">
                      {PRODUCT_LINKS.map((item) => {
                        const Icon = item.icon;
                        return (
                          <Link
                            key={item.to}
                            to={item.to}
                            onClick={closeAll}
                            role="menuitem"
                            className="group flex items-start gap-3 rounded-xl p-2.5 transition-colors hover:bg-[#F8FAFC]"
                          >
                            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#155EEF] group-hover:bg-[#155EEF] group-hover:text-white transition-colors">
                              <Icon className="h-4 w-4" />
                            </span>
                            <span>
                              <span className="block text-[13px] font-semibold text-[#101828]">
                                {item.label}
                              </span>
                              <span className="block text-[11.5px] leading-[1.35] text-[#667085]">
                                {item.description}
                              </span>
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link
              to="/features"
              onClick={closeAll}
              className="text-[13px] font-bold tracking-[-0.015em] px-3.5 py-1.5 rounded-full text-[#344054] hover:text-[#101828] hover:bg-slate-100 transition-all"
            >
              Features
            </Link>
            <Link
              to="/how-it-works"
              onClick={closeAll}
              className="text-[13px] font-bold tracking-[-0.015em] px-3.5 py-1.5 rounded-full text-[#344054] hover:text-[#101828] hover:bg-slate-100 transition-all"
            >
              How It Works
            </Link>
            <Link
              to="/integrations"
              onClick={closeAll}
              className="text-[13px] font-bold tracking-[-0.015em] px-3.5 py-1.5 rounded-full text-[#344054] hover:text-[#101828] hover:bg-slate-100 transition-all"
            >
              Integrations
            </Link>
            <Link
              to="/pricing"
              onClick={closeAll}
              className="text-[13px] font-bold tracking-[-0.015em] px-3.5 py-1.5 rounded-full text-[#344054] hover:text-[#101828] hover:bg-slate-100 transition-all"
            >
              Pricing
            </Link>

            <div
              className="relative"
              onMouseEnter={() => setOpenMenu('resources')}
              onMouseLeave={() => setOpenMenu(null)}
            >
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === 'resources' ? null : 'resources')}
                aria-expanded={openMenu === 'resources'}
                aria-haspopup="menu"
                className={cn(
                  'flex items-center gap-1 text-[13px] font-bold tracking-[-0.015em] px-3.5 py-1.5 rounded-full transition-all cursor-pointer',
                  openMenu === 'resources'
                    ? 'bg-[#EEF4FF] text-[#155EEF]'
                    : 'text-[#344054] hover:text-[#101828] hover:bg-slate-100',
                )}
              >
                <span>Resources</span>
                <ChevronDown
                  className={cn(
                    'size-3 transition-transform',
                    openMenu === 'resources' ? 'rotate-180 text-[#155EEF]' : 'text-slate-400',
                  )}
                />
              </button>

              <AnimatePresence>
                {openMenu === 'resources' && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.15 }}
                    role="menu"
                    className="absolute right-0 top-full pt-3 w-[310px]"
                  >
                    <div className="rounded-2xl border border-slate-200 bg-white p-2.5 shadow-[0_24px_60px_rgba(16,24,40,0.12)] space-y-1">
                      {RESOURCE_LINKS.map((item) => {
                        const Icon = item.icon;
                        return (
                          <Link
                            key={item.to}
                            to={item.to}
                            onClick={closeAll}
                            role="menuitem"
                            className="group flex items-start gap-3 rounded-xl p-2.5 transition-colors hover:bg-[#F8FAFC]"
                          >
                            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#155EEF] group-hover:bg-[#155EEF] group-hover:text-white transition-colors">
                              <Icon className="h-4 w-4" />
                            </span>
                            <span>
                              <span className="block text-[13px] font-semibold text-[#101828]">
                                {item.label}
                              </span>
                              <span className="block text-[11.5px] leading-[1.35] text-[#667085]">
                                {item.description}
                              </span>
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>
        </div>

        {/* Right Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <MovingBorderButton
              to="/dashboard"
              variant="easibie-blue"
              size="sm"
              icon={<ArrowRight className="size-3.5 stroke-[2.5]" />}
            >
              Open Dashboard
            </MovingBorderButton>
          ) : (
            <>
              <Link
                to="/login"
                className="inline-flex items-center text-[12.5px] font-bold text-[#344054] hover:text-[#101828] px-3.5 py-1.5 rounded-full border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-all"
              >
                Log In
              </Link>
              <MovingBorderButton
                to="/signup"
                variant="easibie-blue"
                size="sm"
                icon={<ArrowRight className="size-3.5 stroke-[2.5]" />}
              >
                Get Started
              </MovingBorderButton>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-[#344054] lg:hidden hover:bg-slate-100"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.16 }}
            className="pointer-events-auto mx-auto mt-2 max-w-[74rem] rounded-2xl border border-slate-200 bg-white p-4 shadow-xl lg:hidden max-h-[80vh] overflow-y-auto"
          >
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => setMobileSection(mobileSection === 'product' ? null : 'product')}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-[14px] font-semibold text-[#101828] hover:bg-slate-50"
              >
                Product
                <ChevronDown
                  className={cn(
                    'h-4 w-4 text-slate-400 transition-transform',
                    mobileSection === 'product' && 'rotate-180 text-[#155EEF]',
                  )}
                />
              </button>
              {mobileSection === 'product' && (
                <div className="space-y-1 pl-3 pb-1">
                  {PRODUCT_LINKS.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={closeAll}
                      className="block rounded-lg px-3 py-2 text-[13px] font-medium text-[#475467] hover:bg-slate-50 hover:text-[#155EEF]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}

              <Link
                to="/features"
                onClick={closeAll}
                className="block rounded-xl px-3 py-2.5 text-[14px] font-semibold text-[#101828] hover:bg-slate-50"
              >
                Features
              </Link>
              <Link
                to="/how-it-works"
                onClick={closeAll}
                className="block rounded-xl px-3 py-2.5 text-[14px] font-semibold text-[#101828] hover:bg-slate-50"
              >
                How It Works
              </Link>
              <Link
                to="/integrations"
                onClick={closeAll}
                className="block rounded-xl px-3 py-2.5 text-[14px] font-semibold text-[#101828] hover:bg-slate-50"
              >
                Integrations
              </Link>
              <Link
                to="/pricing"
                onClick={closeAll}
                className="block rounded-xl px-3 py-2.5 text-[14px] font-semibold text-[#101828] hover:bg-slate-50"
              >
                Pricing
              </Link>

              <button
                type="button"
                onClick={() => setMobileSection(mobileSection === 'resources' ? null : 'resources')}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-[14px] font-semibold text-[#101828] hover:bg-slate-50"
              >
                Resources
                <ChevronDown
                  className={cn(
                    'h-4 w-4 text-slate-400 transition-transform',
                    mobileSection === 'resources' && 'rotate-180 text-[#155EEF]',
                  )}
                />
              </button>
              {mobileSection === 'resources' && (
                <div className="space-y-1 pl-3 pb-1">
                  {RESOURCE_LINKS.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={closeAll}
                      className="block rounded-lg px-3 py-2 text-[13px] font-medium text-[#475467] hover:bg-slate-50 hover:text-[#155EEF]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}

              <div className="pt-3 mt-2 border-t border-slate-200 flex flex-col gap-2">
                {user ? (
                  <Link
                    to="/dashboard"
                    onClick={closeAll}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#155EEF] px-4 py-2.5 text-[13.5px] font-bold text-white"
                  >
                    Open Dashboard
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={closeAll}
                      className="inline-flex w-full items-center justify-center rounded-full border border-slate-300 px-4 py-2.5 text-[13.5px] font-semibold text-[#344054] hover:bg-slate-50"
                    >
                      Log In
                    </Link>
                    <Link
                      to="/signup"
                      onClick={closeAll}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#155EEF] px-4 py-2.5 text-[13.5px] font-bold text-white"
                    >
                      Get Started Free
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
