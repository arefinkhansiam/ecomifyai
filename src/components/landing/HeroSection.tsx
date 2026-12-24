import { Link } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Sparkles,
  Ruler,
  ShieldCheck,
  Layers,
  LayoutDashboard,
  Shirt,
  Table2,
  Wrench,
  Store,
  CheckCircle2,
  Upload,
} from 'lucide-react';
import { EasibieLogo } from '@/components/EasibieLogo';
import demoBefore from '@/assets/demo-before.jpg';
import demoAfter from '@/assets/demo-after.jpg';

const FLOATING_CARDS_LEFT = [
  {
    title: 'AI Photo Try-On',
    subtitle: 'Preview garments on shopper photos',
    icon: Sparkles,
  },
  {
    title: 'Smart Size',
    subtitle: 'Chart-backed size guidance',
    icon: Ruler,
  },
] as const;

const FLOATING_CARDS_RIGHT = [
  {
    title: 'Size Guard',
    subtitle: 'Reduce sizing uncertainty early',
    icon: ShieldCheck,
  },
  {
    title: 'Complete Your Look',
    subtitle: 'Recommend matching catalog items',
    icon: Layers,
  },
] as const;

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#FFFFFF] via-[#F9FBFF] to-[#F5F7FA] pt-12 pb-16 sm:pt-16 sm:pb-24">
      {/* Subtle architectural grid lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            'linear-gradient(to right, #EAECF0 1px, transparent 1px), linear-gradient(to bottom, #EAECF0 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          maskImage: 'radial-gradient(ellipse 80% 60% at 50% 25%, #000 40%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 80% 60% at 50% 25%, #000 40%, transparent 100%)',
        }}
      />

      <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Centered Header + Floating Side Callouts */}
        <div className="relative mx-auto max-w-[1120px]">
          {/* Left floating callouts (desktop) */}
          <div className="hidden xl:flex flex-col gap-4 absolute left-0 top-10 w-[236px]">
            {FLOATING_CARDS_LEFT.map((card, idx) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.title}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.45, delay: 0.15 + idx * 0.1 }}
                  className="relative rounded-2xl border border-[#EAECF0] bg-white p-3.5 shadow-[0_8px_24px_rgba(16,24,40,0.05)]"
                >
                  <div className="flex items-start gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#155EEF]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-[13px] font-semibold text-[#101828]">{card.title}</p>
                      <p className="text-[11.5px] leading-[1.4] text-[#667085]">{card.subtitle}</p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Right floating callouts (desktop) */}
          <div className="hidden xl:flex flex-col gap-4 absolute right-0 top-10 w-[236px]">
            {FLOATING_CARDS_RIGHT.map((card, idx) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.title}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.45, delay: 0.2 + idx * 0.1 }}
                  className="relative rounded-2xl border border-[#EAECF0] bg-white p-3.5 shadow-[0_8px_24px_rgba(16,24,40,0.05)]"
                >
                  <div className="flex items-start gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#155EEF]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-[13px] font-semibold text-[#101828]">{card.title}</p>
                      <p className="text-[11.5px] leading-[1.4] text-[#667085]">{card.subtitle}</p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Center Hero Copy */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="mx-auto max-w-[660px] text-center"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D1E0FF] bg-[#EEF4FF] px-3.5 py-1.5 text-[12.5px] font-semibold text-[#155EEF]">
              <Sparkles className="h-3.5 w-3.5" />
              AI-Powered Fashion Commerce
            </span>

            <h1 className="mt-5 text-[36px] font-bold leading-[1.1] tracking-[-0.03em] text-[#101828] sm:text-[50px] lg:text-[56px]">
              Let Customers{' '}
              <span className="text-[#155EEF]">Try Before They Buy.</span>
            </h1>

            <p className="mx-auto mt-5 max-w-[560px] text-[16px] leading-[1.6] text-[#667085] sm:text-[18px]">
              Give shoppers a more confident way to choose the right outfit with AI Photo Try-On,
              Smart Size recommendations, Size Guard, and built-in e-commerce utility tools.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 rounded-[10px] bg-[#155EEF] px-6 py-3 text-[15px] font-semibold text-white shadow-[0_2px_6px_rgba(21,94,239,0.28)] transition-all hover:bg-[#104BCC]"
              >
                Get Started Free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/features"
                className="inline-flex items-center gap-2 rounded-[10px] border border-[#D0D5DD] bg-white px-6 py-3 text-[15px] font-semibold text-[#344054] transition-colors hover:bg-[#F9FAFB] hover:text-[#101828]"
              >
                Explore Features
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Connecting lines + Large Centered Product Frame */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.15 }}
          className="relative mx-auto mt-12 max-w-[980px]"
        >
          {/* Decorative connecting side lines on desktop */}
          <div
            aria-hidden="true"
            className="hidden xl:block pointer-events-none absolute -left-24 top-1/2 w-24 border-t border-dashed border-[#D0D5DD]"
          />
          <div
            aria-hidden="true"
            className="hidden xl:block pointer-events-none absolute -right-24 top-1/2 w-24 border-t border-dashed border-[#D0D5DD]"
          />

          <div className="overflow-hidden rounded-[22px] border border-[#EAECF0] bg-white shadow-[0_24px_64px_rgba(16,24,40,0.09)]">
            {/* Browser Top Chrome */}
            <div className="flex items-center justify-between border-b border-[#EAECF0] bg-[#F9FAFB] px-4 py-3 sm:px-6">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#EAECF0]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#EAECF0]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#EAECF0]" />
                <span className="ml-2 rounded-md border border-[#EAECF0] bg-white px-2.5 py-0.5 text-[11.5px] font-medium text-[#667085]">
                  app.easibie.com/try-on
                </span>
              </div>
              <div className="hidden sm:flex items-center gap-2 text-[12px] font-medium text-[#475467]">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF4FF] px-2.5 py-0.5 text-[#155EEF]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#155EEF]" />
                  AI Photo Try-On Active
                </span>
              </div>
            </div>

            {/* Inside App Mockup */}
            <div className="grid grid-cols-1 md:grid-cols-12">
              {/* Mini Sidebar */}
              <div className="hidden md:flex md:col-span-3 flex-col justify-between border-r border-[#EAECF0] bg-[#FCFCFD] p-4">
                <div>
                  <div className="px-2 pb-4">
                    <EasibieLogo size="sm" />
                  </div>
                  <div className="space-y-1">
                    {[
                      { label: 'Overview', icon: LayoutDashboard, active: false },
                      { label: 'AI Photo Try-On', icon: Sparkles, active: true },
                      { label: 'Products', icon: Shirt, active: false },
                      { label: 'Size Charts', icon: Table2, active: false },
                      { label: 'E-commerce Integration', icon: Store, active: false },
                      { label: 'Utility Tools', icon: Wrench, active: false },
                    ].map((item) => {
                      const Icon = item.icon;
                      return (
                        <div
                          key={item.label}
                          className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12.5px] font-medium ${
                            item.active
                              ? 'bg-[#EEF4FF] text-[#155EEF]'
                              : 'text-[#475467]'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-6 rounded-xl border border-[#EAECF0] bg-white p-3">
                  <p className="text-[11px] font-medium text-[#667085]">Universal Credit Wallet</p>
                  <p className="mt-0.5 text-[15px] font-bold text-[#101828]">500 credits / mo</p>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EEF4FF]">
                    <div className="h-full w-3/4 rounded-full bg-[#155EEF]" />
                  </div>
                </div>
              </div>

              {/* Main Try-On Preview Canvas */}
              <div className="md:col-span-9 p-5 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAECF0] pb-4">
                  <div>
                    <h2 className="text-[16px] font-semibold text-[#101828]">
                      AI Photo Try-On Workspace
                    </h2>
                    <p className="text-[12.5px] text-[#667085]">
                      Compare original customer photo and generated outfit side by side
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAECF0] bg-[#F9FAFB] px-3 py-1.5 text-[12px] font-medium text-[#344054]">
                      <Upload className="h-3.5 w-3.5 text-[#155EEF]" />
                      Upload Photo
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-3 py-1.5 text-[12px] font-semibold text-white">
                      Generate Try-On
                    </span>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* Original Photo */}
                  <div className="overflow-hidden rounded-xl border border-[#EAECF0] bg-[#F9FAFB]">
                    <div className="flex items-center justify-between border-b border-[#EAECF0] bg-white px-3.5 py-2">
                      <span className="text-[12px] font-semibold text-[#344054]">
                        Original Photo
                      </span>
                      <span className="text-[11px] text-[#667085]">Customer Upload</span>
                    </div>
                    <div className="aspect-[4/4] overflow-hidden bg-[#F2F4F7]">
                      <img
                        src={demoBefore}
                        alt="Original customer photo before AI Photo Try-On"
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  </div>

                  {/* Generated Try-On Result */}
                  <div className="overflow-hidden rounded-xl border border-[#D1E0FF] bg-[#F9FBFF]">
                    <div className="flex items-center justify-between border-b border-[#D1E0FF] bg-white px-3.5 py-2">
                      <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#155EEF]">
                        <Sparkles className="h-3.5 w-3.5" />
                        AI Try-On Result
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF4FF] px-2 py-0.5 text-[11px] font-medium text-[#155EEF]">
                        <CheckCircle2 className="h-3 w-3" />
                        Size M Fit
                      </span>
                    </div>
                    <div className="aspect-[4/4] overflow-hidden bg-[#F2F4F7]">
                      <img
                        src={demoAfter}
                        alt="Customer previewing garment with Easibie AI Photo Try-On"
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
