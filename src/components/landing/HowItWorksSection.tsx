import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Upload,
  Store,
  Sparkles,
  CheckCircle2,
  Link2,
  Table2,
  ShoppingBag,
  Ruler,
  ShieldCheck,
  QrCode,
} from 'lucide-react';
import { EasibieLogo } from '@/components/EasibieLogo';
import {
  Shell,
  Node,
  ShortTag,
  Heading,
  MovingBorderButton,
} from '@/components/landing/BlueprintPrimitives';
import demoAfter from '@/assets/demo-after.jpg';

const STEPS = [
  {
    number: '01',
    title: 'Upload Products & Size Charts',
    description:
      'Add your clothing photo, universal product link, available colors, and select a saved size chart in New Try-On.',
    icon: Upload,
  },
  {
    number: '02',
    title: 'Connect Storefront or Share Link',
    description:
      'Sync your Shopify catalog, customize your Embed & Share Try-On button, or share your hosted QR link.',
    icon: Store,
  },
  {
    number: '03',
    title: 'Shoppers Preview Fit & Buy',
    description:
      'Customers open the Try-On view without logging in, preview AI Photo Try-On, check Smart Size & Size Guard, and order.',
    icon: Sparkles,
  },
] as const;

export function HowItWorksSection() {
  const [activeStep, setActiveStep] = useState(0);

  return (
    <section className="bg-white text-[#101828] border-t border-dashed border-slate-200">
      <Shell className="relative px-6 py-16 sm:px-10 sm:py-24">
        <Node className="left-0 top-0" />
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Real Dashboard / Customer Try-On Demonstration */}
          <div className="lg:col-span-6">
            <div className="surface-3d rounded-[26px] border border-slate-200/80 bg-white p-3.5 sm:p-4">
              <div className="overflow-hidden rounded-[20px] border border-slate-200 bg-white min-h-[410px]">
                {/* Real App Browser Bar */}
                <div className="flex items-center justify-between border-b border-slate-200 bg-[#FAFAFA] px-4 py-3">
                  <div className="flex items-center gap-2">
                    <EasibieLogo size="sm" />
                    <span className="hidden sm:inline rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-[#667085]">
                      {activeStep === 0 && 'app.easibie.com/dashboard/upload'}
                      {activeStep === 1 && 'app.easibie.com/dashboard/embed'}
                      {activeStep === 2 && 'easibie.com/ar/store/oxford-shirt'}
                    </span>
                  </div>
                  <span className="icon-3d-blue rounded-full px-2.5 py-0.5 text-[10.5px] font-bold text-white">
                    {activeStep === 2 ? 'Customer View' : 'Merchant Dashboard'}
                  </span>
                </div>

                <AnimatePresence mode="wait">
                  {activeStep === 0 && (
                    <motion.div
                      key="step-0"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.18 }}
                      className="p-5 space-y-3.5"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-[14px] font-bold text-[#09090B]">
                            New Try-On Product
                          </p>
                          <p className="text-[11.5px] text-[#71717A]">
                            Actual 4-step Easibie product creation flow
                          </p>
                        </div>
                        <span className="icon-3d-blue rounded-full px-3 py-1 text-[11px] font-bold text-white">
                          Publish Product
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <div className="surface-3d rounded-xl p-3">
                          <p className="text-[10.5px] font-bold uppercase text-[#155EEF]">
                            Step 1 • Category
                          </p>
                          <p className="mt-1 text-[12.5px] font-bold text-[#09090B]">
                            Shirts &amp; Tops
                          </p>
                        </div>
                        <div className="surface-3d rounded-xl p-3">
                          <p className="text-[10.5px] font-bold uppercase text-[#155EEF]">
                            Step 2 • Product Link
                          </p>
                          <p className="mt-1 text-[12px] font-medium text-[#52525B] truncate">
                            https://store.com/oxford-shirt
                          </p>
                        </div>
                      </div>

                      <div className="surface-3d rounded-xl p-3">
                        <p className="text-[10.5px] font-bold uppercase text-[#155EEF]">
                          Step 3 • Available Colors
                        </p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {[
                            { name: 'White', hex: '#FFFFFF' },
                            { name: 'Sky Blue', hex: '#155EEF' },
                            { name: 'Navy', hex: '#1E293B' },
                          ].map((c) => (
                            <span
                              key={c.name}
                              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#09090B]"
                            >
                              <span
                                className="size-2.5 rounded-full border border-slate-300"
                                style={{ backgroundColor: c.hex }}
                              />
                              {c.name}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="surface-3d rounded-xl p-3">
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#09090B]">
                            <Table2 className="size-3.5 text-[#155EEF]" />
                            Step 4 • Assigned Size Chart (Tops — Regular)
                          </span>
                          <span className="text-[11px] font-bold text-[#155EEF]">S – XL</span>
                        </div>
                        <div className="mt-2 grid grid-cols-4 gap-1.5 text-center text-[11px]">
                          {['S (92cm)', 'M (98cm)', 'L (104cm)', 'XL (110cm)'].map((s) => (
                            <div
                              key={s}
                              className="rounded-lg border border-slate-200 bg-white py-1.5 font-semibold text-[#344054]"
                            >
                              {s}
                            </div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activeStep === 1 && (
                    <motion.div
                      key="step-1"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.18 }}
                      className="p-5 space-y-3.5"
                    >
                      <div className="surface-3d rounded-xl p-4 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-2 text-[12.5px] font-bold text-[#09090B]">
                            <ShoppingBag className="size-4 text-[#155EEF]" />
                            Store Integration (Shopify)
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                            <CheckCircle2 className="size-3" />
                            Synced
                          </span>
                        </div>
                        <p className="text-[12px] text-[#52525B]">
                          Product variants, pricing, and checkout URLs are synced automatically.
                        </p>
                      </div>

                      <div className="surface-3d rounded-xl p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[12.5px] font-bold text-[#09090B]">
                            Storefront Button Preview
                          </span>
                          <span className="text-[11px] font-semibold text-[#155EEF]">
                            Embed &amp; Share
                          </span>
                        </div>
                        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3">
                          <div>
                            <p className="text-[12.5px] font-bold text-[#09090B]">
                              Classic Oxford Shirt
                            </p>
                            <p className="text-[11px] text-[#71717A]">$54.00 • In Stock</p>
                          </div>
                          <span className="icon-3d-blue inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11.5px] font-bold text-white">
                            <Sparkles className="size-3.5" />
                            Try On with AI
                          </span>
                        </div>
                      </div>

                      <div className="surface-3d rounded-xl p-3.5 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Link2 className="size-4 text-[#155EEF]" />
                          <span className="text-[12px] font-semibold text-[#344054]">
                            easibie.com/ar/store/oxford-shirt
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#155EEF]">
                          <QrCode className="size-3.5" />
                          QR Ready
                        </span>
                      </div>
                    </motion.div>
                  )}

                  {activeStep === 2 && (
                    <motion.div
                      key="step-2"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.18 }}
                      className="p-4 grid grid-cols-1 sm:grid-cols-12 gap-4"
                    >
                      <div className="sm:col-span-7 overflow-hidden rounded-xl border border-slate-200 bg-white">
                        <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2 text-[11px] font-bold text-[#155EEF]">
                          <span>AI Photo Try-On Result</span>
                          <span>No Login</span>
                        </div>
                        <img
                          src={demoAfter}
                          alt="Customer viewing AI Photo Try-On garment result"
                          className="h-[265px] w-full object-cover object-top"
                        />
                      </div>

                      <div className="sm:col-span-5 flex flex-col justify-between space-y-2.5">
                        <div className="surface-3d rounded-xl p-3">
                          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#667085]">
                            <Ruler className="size-3.5 text-[#155EEF]" />
                            Smart Size
                          </div>
                          <p className="mt-1 text-[20px] font-black text-[#09090B]">Size M</p>
                          <p className="text-[11px] font-semibold text-[#155EEF]">
                            Ideal Regular Fit
                          </p>
                        </div>

                        <div className="surface-3d rounded-xl p-3">
                          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#155EEF]">
                            <ShieldCheck className="size-3.5" />
                            Size Guard Verified
                          </div>
                          <p className="mt-1 text-[11px] leading-[1.4] text-[#52525B]">
                            Chest &amp; shoulder measurements align with your profile.
                          </p>
                        </div>

                        <div className="icon-3d-blue rounded-full px-3 py-2.5 text-center text-[12px] font-bold text-white">
                          Add to Store Cart
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Right Interactive Steps */}
          <div className="lg:col-span-6">
            <ShortTag>How It Works</ShortTag>
            <Heading
              top="From Product Upload"
              bottom="to Live Try-On in Minutes"
              className="mt-5"
            />
            <p className="mt-3 text-[15.5px] leading-[1.6] text-[#667085]">
              Select any step below to inspect the real Easibie workflow from merchant setup to
              live shopper conversion.
            </p>

            <div className="mt-8 space-y-4">
              {STEPS.map((step, idx) => {
                const Icon = step.icon;
                const isActive = activeStep === idx;
                return (
                  <button
                    key={step.number}
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    className={`surface-3d flex w-full items-start gap-4 rounded-2xl p-4 text-left transition-all cursor-pointer ${
                      isActive
                        ? 'border-2 border-[#155EEF] shadow-[0_14px_32px_rgba(21,94,239,0.12)]'
                        : 'border-0 hover:-translate-y-0.5'
                    }`}
                  >
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
                        isActive
                          ? 'bg-[#155EEF] text-white'
                          : 'bg-[#EEF4FF] text-[#155EEF]'
                      }`}
                    >
                      <Icon className="h-5 w-5 stroke-[1.9]" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[12px] font-bold text-[#155EEF]">{step.number}</span>
                        <h3 className="text-[16px] font-bold text-[#101828]">{step.title}</h3>
                      </div>
                      <p className="mt-1 text-[14px] leading-[1.55] text-[#667085]">
                        {step.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <MovingBorderButton
                to="/signup"
                variant="easibie-blue"
                size="md"
                icon={<ArrowRight className="size-4 stroke-[2.5]" />}
              >
                Start Free Today
              </MovingBorderButton>
            </div>
          </div>
        </div>
      </Shell>
    </section>
  );
}
