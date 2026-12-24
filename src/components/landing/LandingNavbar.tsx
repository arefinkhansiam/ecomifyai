import { useState, useEffect, useRef } from 'react';
import { Link } from '@tanstack/react-router';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown,
  Menu,
  X,
  ArrowUpRight,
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

const PRODUCT_LINKS = [
  {
    label: 'Platform Overview',
    description: 'See how Easibie connects try-on, sizing, and utility tools',
    to: '/product',
    icon: LayoutGrid,
  },
  {
    label: 'AI Photo Try-On',
    description: 'Let shoppers preview clothing on their own photo',
    to: '/product/ai-photo-try-on',
    icon: Sparkles,
  },
  {
    label: 'Smart Size',
    description: 'Data-driven size recommendations from store charts',
    to: '/product/smart-size',
    icon: Ruler,
  },
  {
    label: 'Size Guard',
    description: 'Pre-checkout fit guidance to reduce avoidable returns',
    to: '/product/size-guard',
    icon: ShieldCheck,
  },
  {
    label: 'Size Chart Management',
    description: 'Paste, upload, or edit reusable garment size charts',
    to: '/product/size-chart-management',
    icon: Table2,
  },
  {
    label: 'Complete Your Look',
    description: 'Complementary item recommendations from your catalog',
    to: '/product/complete-your-look',
    icon: Layers,
  },
  {
    label: 'E-commerce Utility Tools',
    description: 'Profit calculators, image tools, and merchant utilities',
    to: '/product/utility-tools',
    icon: Wrench,
  },
] as const;

const RESOURCE_LINKS = [
  {
    label: 'Resources Hub',
    description: 'Playbooks, guides, and e-commerce sizing articles',
    to: '/resources',
    icon: BookOpen,
  },
  {
    label: 'Blog',
    description: 'Insights on AI try-on, fit confidence, and conversion',
    to: '/resources/blog',
    icon: FileText,
  },
  {
    label: 'Guides',
    description: 'Step-by-step setup and size chart workflows',
    to: '/resources/guides',
    icon: BookOpen,
  },
  {
    label: 'Help Center',
    description: 'Answers on credits, plans, and store integration',
    to: '/help',
    icon: HelpCircle,
  },
  {
    label: 'Contact',
    description: 'Reach the Easibie team for onboarding or support',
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
    const onScroll = () => setScrolled(window.scrollY > 12);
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
      className={`sticky top-0 z-50 w-full transition-all duration-200 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-[#EAECF0] shadow-[0_1px_8px_rgba(16,24,40,0.04)]'
          : 'bg-white/90 backdrop-blur-sm border-b border-[#EAECF0]/80'
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={closeAll}
          className="flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF] rounded-lg"
          aria-label="Easibie Home"
        >
          <EasibieLogo size="sm" />
        </Link>

        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
          {/* Product Dropdown */}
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
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[14px] font-medium transition-colors cursor-pointer ${
                openMenu === 'product'
                  ? 'bg-[#EEF4FF] text-[#155EEF]'
                  : 'text-[#344054] hover:text-[#101828] hover:bg-[#F5F7FA]'
              }`}
            >
              Product
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                  openMenu === 'product' ? 'rotate-180 text-[#155EEF]' : 'text-[#667085]'
                }`}
              />
            </button>

            <AnimatePresence>
              {openMenu === 'product' && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.15 }}
                  role="menu"
                  className="absolute left-0 top-full pt-2 w-[540px]"
                >
                  <div className="rounded-2xl border border-[#EAECF0] bg-white p-3 shadow-[0_20px_48px_rgba(16,24,40,0.10)] grid grid-cols-2 gap-1.5">
                    {PRODUCT_LINKS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={closeAll}
                          role="menuitem"
                          className="group flex items-start gap-3 rounded-xl p-2.5 transition-colors hover:bg-[#F5F7FA]"
                        >
                          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#155EEF] group-hover:bg-[#155EEF] group-hover:text-white transition-colors">
                            <Icon className="h-4 w-4" />
                          </span>
                          <span>
                            <span className="block text-[13.5px] font-semibold text-[#101828]">
                              {item.label}
                            </span>
                            <span className="block text-[12px] leading-[1.4] text-[#667085]">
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
            className="rounded-lg px-3.5 py-2 text-[14px] font-medium text-[#344054] transition-colors hover:bg-[#F5F7FA] hover:text-[#101828]"
          >
            Features
          </Link>
          <Link
            to="/how-it-works"
            onClick={closeAll}
            className="rounded-lg px-3.5 py-2 text-[14px] font-medium text-[#344054] transition-colors hover:bg-[#F5F7FA] hover:text-[#101828]"
          >
            How It Works
          </Link>
          <Link
            to="/integrations"
            onClick={closeAll}
            className="rounded-lg px-3.5 py-2 text-[14px] font-medium text-[#344054] transition-colors hover:bg-[#F5F7FA] hover:text-[#101828]"
          >
            Integrations
          </Link>
          <Link
            to="/pricing"
            onClick={closeAll}
            className="rounded-lg px-3.5 py-2 text-[14px] font-medium text-[#344054] transition-colors hover:bg-[#F5F7FA] hover:text-[#101828]"
          >
            Pricing
          </Link>

          {/* Resources Dropdown */}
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
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[14px] font-medium transition-colors cursor-pointer ${
                openMenu === 'resources'
                  ? 'bg-[#EEF4FF] text-[#155EEF]'
                  : 'text-[#344054] hover:text-[#101828] hover:bg-[#F5F7FA]'
              }`}
            >
              Resources
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                  openMenu === 'resources' ? 'rotate-180 text-[#155EEF]' : 'text-[#667085]'
                }`}
              />
            </button>

            <AnimatePresence>
              {openMenu === 'resources' && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.15 }}
                  role="menu"
                  className="absolute right-0 top-full pt-2 w-[320px]"
                >
                  <div className="rounded-2xl border border-[#EAECF0] bg-white p-2.5 shadow-[0_20px_48px_rgba(16,24,40,0.10)] space-y-1">
                    {RESOURCE_LINKS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={closeAll}
                          role="menuitem"
                          className="group flex items-start gap-3 rounded-xl p-2.5 transition-colors hover:bg-[#F5F7FA]"
                        >
                          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#155EEF] group-hover:bg-[#155EEF] group-hover:text-white transition-colors">
                            <Icon className="h-4 w-4" />
                          </span>
                          <span>
                            <span className="block text-[13.5px] font-semibold text-[#101828]">
                              {item.label}
                            </span>
                            <span className="block text-[12px] leading-[1.4] text-[#667085]">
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

        <div className="hidden lg:flex items-center gap-3">
          {user ? (
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#155EEF] px-4 py-2.5 text-[14px] font-semibold text-white shadow-[0_1px_2px_rgba(16,24,40,0.08)] transition-colors hover:bg-[#104BCC]"
            >
              Open Dashboard
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg px-3.5 py-2 text-[14px] font-medium text-[#344054] transition-colors hover:bg-[#F5F7FA] hover:text-[#101828]"
              >
                Log In
              </Link>
              <Link
                to="/signup"
                className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#155EEF] px-4 py-2.5 text-[14px] font-semibold text-white shadow-[0_1px_2px_rgba(16,24,40,0.08)] transition-colors hover:bg-[#104BCC]"
              >
                Get Started
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#EAECF0] text-[#344054] lg:hidden hover:bg-[#F5F7FA]"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18 }}
            className="overflow-hidden border-t border-[#EAECF0] bg-white lg:hidden"
          >
            <div className="mx-auto max-w-[1280px] space-y-2 px-4 py-4 sm:px-6 max-h-[82vh] overflow-y-auto">
              <div>
                <button
                  type="button"
                  onClick={() => setMobileSection(mobileSection === 'product' ? null : 'product')}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-[15px] font-semibold text-[#101828] hover:bg-[#F5F7FA]"
                >
                  Product
                  <ChevronDown
                    className={`h-4 w-4 text-[#667085] transition-transform ${
                      mobileSection === 'product' ? 'rotate-180 text-[#155EEF]' : ''
                    }`}
                  />
                </button>
                {mobileSection === 'product' && (
                  <div className="mt-1 space-y-1 pl-3">
                    {PRODUCT_LINKS.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={closeAll}
                        className="block rounded-lg px-3 py-2 text-[14px] font-medium text-[#475467] hover:bg-[#F5F7FA] hover:text-[#155EEF]"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <Link
                to="/features"
                onClick={closeAll}
                className="block rounded-lg px-3 py-2.5 text-[15px] font-semibold text-[#101828] hover:bg-[#F5F7FA]"
              >
                Features
              </Link>
              <Link
                to="/how-it-works"
                onClick={closeAll}
                className="block rounded-lg px-3 py-2.5 text-[15px] font-semibold text-[#101828] hover:bg-[#F5F7FA]"
              >
                How It Works
              </Link>
              <Link
                to="/integrations"
                onClick={closeAll}
                className="block rounded-lg px-3 py-2.5 text-[15px] font-semibold text-[#101828] hover:bg-[#F5F7FA]"
              >
                Integrations
              </Link>
              <Link
                to="/pricing"
                onClick={closeAll}
                className="block rounded-lg px-3 py-2.5 text-[15px] font-semibold text-[#101828] hover:bg-[#F5F7FA]"
              >
                Pricing
              </Link>

              <div>
                <button
                  type="button"
                  onClick={() =>
                    setMobileSection(mobileSection === 'resources' ? null : 'resources')
                  }
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-[15px] font-semibold text-[#101828] hover:bg-[#F5F7FA]"
                >
                  Resources
                  <ChevronDown
                    className={`h-4 w-4 text-[#667085] transition-transform ${
                      mobileSection === 'resources' ? 'rotate-180 text-[#155EEF]' : ''
                    }`}
                  />
                </button>
                {mobileSection === 'resources' && (
                  <div className="mt-1 space-y-1 pl-3">
                    {RESOURCE_LINKS.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={closeAll}
                        className="block rounded-lg px-3 py-2 text-[14px] font-medium text-[#475467] hover:bg-[#F5F7FA] hover:text-[#155EEF]"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#EAECF0] flex flex-col gap-2.5">
                {user ? (
                  <Link
                    to="/dashboard"
                    onClick={closeAll}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-[10px] bg-[#155EEF] px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-[#104BCC]"
                  >
                    Open Dashboard
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={closeAll}
                      className="inline-flex w-full items-center justify-center rounded-[10px] border border-[#EAECF0] px-4 py-2.5 text-[14px] font-semibold text-[#344054] hover:bg-[#F5F7FA]"
                    >
                      Log In
                    </Link>
                    <Link
                      to="/signup"
                      onClick={closeAll}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-[10px] bg-[#155EEF] px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-[#104BCC]"
                    >
                      Get Started
                      <ArrowUpRight className="h-4 w-4" />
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
