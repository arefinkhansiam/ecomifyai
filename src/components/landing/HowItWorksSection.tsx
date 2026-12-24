import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Upload, Store, Sparkles, CheckCircle2, Link2, Table2 } from 'lucide-react';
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
      'Add your clothing photos, paste or upload your existing size chart, and set available colors and sizes.',
    icon: Upload,
  },
  {
    number: '02',
    title: 'Connect Storefront or Share Link',
    description:
      'Embed the Try-On button on your product pages via E-commerce Integration or share a direct hosted link.',
    icon: Store,
  },
  {
    number: '03',
    title: 'Shoppers Preview Fit & Buy',
    description:
      'Customers upload a photo, view AI Photo Try-On results, check Smart Size & Size Guard, and click through to order.',
    icon: Sparkles,
  },
] as const;

export function HowItWorksSection() {
  const [activeStep, setActiveStep] = useState(2);

  return (
    <section className="bg-[#000000] text-white border-t border-dashed border-zinc-800">
      <Shell className="relative px-6 py-16 sm:px-10 sm:py-24">
        <Node className="left-0 top-0" />
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Interactive Tablet Preview */}
          <div className="lg:col-span-6">
            <div className="rounded-[26px] border border-zinc-800 bg-[#09090b] p-3 shadow-[0_24px_64px_rgba(0,0,0,0.85)]">
              <div className="overflow-hidden rounded-[18px] border border-zinc-800 bg-[#000000] min-h-[360px]">
                <div className="flex items-center justify-between border-b border-dashed border-zinc-800 px-4 py-3">
                  <span className="text-[12.5px] font-semibold text-white">
                    {activeStep === 0 && 'Step 01 — Product & Size Chart Setup'}
                    {activeStep === 1 && 'Step 02 — Storefront Embed & Link'}
                    {activeStep === 2 && 'Step 03 — Customer Try-On View'}
                  </span>
                  <span className="rounded-full bg-[#155EEF]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#93C5FD]">
                    {activeStep === 2 ? 'No Login Needed' : 'Merchant Setup'}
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
                      className="p-5 space-y-4"
                    >
                      <div className="rounded-xl border border-dashed border-[#155EEF]/50 bg-[#155EEF]/10 p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#155EEF] text-white">
                            <Upload className="h-5 w-5" />
                          </span>
                          <div>
                            <p className="text-[13px] font-semibold text-white">
                              Oxford Cotton Shirt.jpg
                            </p>
                            <p className="text-[11.5px] text-zinc-400">
                              Category: Shirts &bull; Colors: White, Navy
                            </p>
                          </div>
                        </div>
                        <span className="rounded-full bg-[#155EEF]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#93C5FD]">
                          Uploaded
                        </span>
                      </div>

                      <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
                        <div className="flex items-center gap-2 text-[12.5px] font-semibold text-white">
                          <Table2 className="h-4 w-4 text-[#60A5FA]" />
                          Assigned Size Chart (cm)
                        </div>
                        <div className="mt-3 grid grid-cols-4 gap-2 text-center text-[11.5px]">
                          {['S (92)', 'M (98)', 'L (104)', 'XL (110)'].map((s) => (
                            <div
                              key={s}
                              className="rounded-lg border border-zinc-800 bg-black py-2 font-medium text-zinc-300"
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
                      className="p-5 space-y-4"
                    >
                      <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-white">
                            <Store className="h-4 w-4 text-[#60A5FA]" />
                            Storefront Button Preview
                          </span>
                          <span className="text-[11px] font-medium text-zinc-400">
                            Shopify &amp; Custom
                          </span>
                        </div>
                        <div className="rounded-lg border border-zinc-800 bg-black p-3.5 flex items-center justify-between">
                          <span className="text-[13px] font-medium text-zinc-300">
                            Oxford Cotton Shirt &mdash; $54.00
                          </span>
                          <span className="rounded-full bg-[#155EEF] px-3.5 py-1.5 text-[12px] font-semibold text-white">
                            Try On with AI
                          </span>
                        </div>
                      </div>

                      <div className="rounded-xl border border-[#155EEF]/40 bg-[#155EEF]/10 p-4 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <Link2 className="h-4 w-4 text-[#60A5FA]" />
                          <span className="text-[12.5px] font-medium text-zinc-200">
                            easibie.com/ar/store/oxford-shirt
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#93C5FD]">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Live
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
                      className="grid grid-cols-1 sm:grid-cols-12 gap-4 p-4"
                    >
                      <div className="sm:col-span-7 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
                        <img
                          src={demoAfter}
                          alt="Customer viewing AI Photo Try-On garment result"
                          className="h-[290px] w-full object-cover object-top"
                        />
                      </div>
                      <div className="sm:col-span-5 flex flex-col justify-between space-y-3">
                        <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                          <p className="text-[11px] font-medium text-zinc-400">Smart Size</p>
                          <p className="mt-0.5 text-[18px] font-bold text-white">Size M</p>
                          <p className="mt-1 text-[11.5px] text-[#60A5FA] font-medium">
                            Regular fit match
                          </p>
                        </div>
                        <div className="rounded-xl border border-[#155EEF]/40 bg-[#155EEF]/10 p-3">
                          <p className="text-[11px] font-semibold text-[#93C5FD]">Size Guard</p>
                          <p className="mt-0.5 text-[12px] leading-[1.45] text-zinc-300">
                            Chest and shoulder measurements align with your profile.
                          </p>
                        </div>
                        <div className="rounded-full bg-[#155EEF] px-3 py-2 text-center text-[12.5px] font-semibold text-white">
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
            <ShortTag variant="blue">How It Works</ShortTag>
            <Heading
              top="From Product Upload"
              bottom="to Live Try-On in Minutes"
              className="mt-5"
            />
            <p className="mt-3 text-[15.5px] leading-[1.6] text-zinc-400">
              Select any step below to preview how Easibie moves from catalog setup to customer
              conversion.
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
                    className={`flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                      isActive
                        ? 'border-[#155EEF] bg-[#155EEF]/10'
                        : 'border-zinc-800 bg-zinc-950/60 hover:border-zinc-700'
                    }`}
                  >
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
                        isActive ? 'bg-[#155EEF] text-white' : 'bg-zinc-900 text-[#60A5FA]'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[12px] font-bold text-[#60A5FA]">{step.number}</span>
                        <h3 className="text-[16px] font-semibold text-white">{step.title}</h3>
                      </div>
                      <p className="mt-1 text-[14px] leading-[1.55] text-zinc-400">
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
