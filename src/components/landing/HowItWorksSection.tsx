import { Link } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import { ArrowRight, Upload, Store, Sparkles } from 'lucide-react';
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
  return (
    <section className="bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Tablet Preview */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6"
          >
            <div className="rounded-[26px] border-[6px] border-[#101828] bg-[#101828] p-2 shadow-[0_24px_60px_rgba(16,24,40,0.12)]">
              <div className="overflow-hidden rounded-[18px] bg-white">
                <div className="flex items-center justify-between border-b border-[#EAECF0] px-4 py-3">
                  <span className="text-[12.5px] font-semibold text-[#101828]">
                    Customer Try-On View
                  </span>
                  <span className="rounded-full bg-[#EEF4FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#155EEF]">
                    No Login Needed
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 p-4">
                  <div className="sm:col-span-7 overflow-hidden rounded-xl border border-[#EAECF0] bg-[#F9FAFB]">
                    <img
                      src={demoAfter}
                      alt="Customer viewing AI Photo Try-On garment result"
                      className="h-[290px] w-full object-cover object-top"
                    />
                  </div>
                  <div className="sm:col-span-5 flex flex-col justify-between space-y-3">
                    <div className="rounded-xl border border-[#EAECF0] bg-[#F9FAFB] p-3">
                      <p className="text-[11px] font-medium text-[#667085]">Smart Size</p>
                      <p className="mt-0.5 text-[18px] font-bold text-[#101828]">Size M</p>
                      <p className="mt-1 text-[11.5px] text-[#155EEF] font-medium">
                        Regular fit match
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#D1E0FF] bg-[#EEF4FF]/60 p-3">
                      <p className="text-[11px] font-semibold text-[#155EEF]">Size Guard</p>
                      <p className="mt-0.5 text-[12px] leading-[1.45] text-[#344054]">
                        Chest and shoulder measurements align with your profile.
                      </p>
                    </div>
                    <div className="rounded-lg bg-[#155EEF] px-3 py-2 text-center text-[12.5px] font-semibold text-white">
                      Add to Store Cart
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Steps */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D1E0FF] bg-[#EEF4FF] px-3 py-1 text-[12px] font-semibold text-[#155EEF]">
              How It Works
            </span>
            <h2 className="mt-4 text-[30px] font-bold leading-[1.15] tracking-[-0.025em] text-[#101828] sm:text-[40px]">
              From Product Upload to Live Customer Try-On in Minutes
            </h2>
            <p className="mt-3 text-[15.5px] leading-[1.6] text-[#667085]">
              Launch AI Photo Try-On and Smart Size on your store without rebuilding your theme or
              hiring a 3D team.
            </p>

            <div className="mt-8 space-y-5">
              {STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.number}
                    className="flex items-start gap-4 rounded-2xl border border-[#EAECF0] bg-[#FCFCFD] p-4 transition-colors hover:border-[#D1E0FF] hover:bg-white"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EEF4FF] text-[#155EEF]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[12px] font-bold text-[#155EEF]">{step.number}</span>
                        <h3 className="text-[16px] font-semibold text-[#101828]">{step.title}</h3>
                      </div>
                      <p className="mt-1 text-[14px] leading-[1.55] text-[#667085]">
                        {step.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 rounded-[10px] bg-[#155EEF] px-5 py-3 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#104BCC]"
              >
                Start Free Today
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/how-it-works"
                className="inline-flex items-center gap-2 rounded-[10px] border border-[#D0D5DD] bg-white px-5 py-3 text-[14.5px] font-semibold text-[#344054] transition-colors hover:bg-[#F9FAFB]"
              >
                View Full Workflow
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
