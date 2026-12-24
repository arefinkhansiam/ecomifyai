import { Link } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Sparkles, ShieldCheck, Layers } from 'lucide-react';
import demoBefore from '@/assets/demo-before.jpg';
import demoAfter from '@/assets/demo-after.jpg';

const SOLUTIONS_POINTS = [
  'Reduce size-related guesswork with Smart Size and Size Guard',
  'Increase buyer confidence with realistic AI Photo Try-On',
  'Cross-sell complementary outfits via Complete Your Look',
  'Keep shoppers moving seamlessly to your product checkout URL',
] as const;

export function SolutionsEditorialSection() {
  return (
    <section className="bg-[#F5F7FA] py-16 sm:py-24 border-y border-[#EAECF0]">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Copy */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-6"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D1E0FF] bg-[#EEF4FF] px-3 py-1 text-[12px] font-semibold text-[#155EEF]">
              Built for Fashion Stores
            </span>
            <h2 className="mt-4 text-[30px] font-bold leading-[1.15] tracking-[-0.025em] text-[#101828] sm:text-[40px]">
              Everything Your Fashion Store Needs to Grow.
            </h2>
            <p className="mt-3 text-[16px] leading-[1.6] text-[#667085]">
              Online clothing shoppers hesitate when they cannot picture the fit or look. Easibie
              brings visual try-on and accurate sizing together in one lightweight customer flow.
            </p>

            <ul className="mt-6 space-y-3.5">
              {SOLUTIONS_POINTS.map((point) => (
                <li key={point} className="flex items-start gap-3 text-[15px] text-[#344054]">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#155EEF]" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/product"
                className="inline-flex items-center gap-2 rounded-[10px] bg-[#155EEF] px-5 py-3 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#104BCC]"
              >
                Explore the Platform
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/integrations"
                className="inline-flex items-center gap-2 rounded-[10px] border border-[#D0D5DD] bg-white px-5 py-3 text-[14.5px] font-semibold text-[#344054] transition-colors hover:bg-[#F9FAFB]"
              >
                E-commerce Integration
              </Link>
            </div>
          </motion.div>

          {/* Right Product Experience Card */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6"
          >
            <div className="rounded-[24px] border border-[#EAECF0] bg-white p-5 sm:p-6 shadow-[0_20px_56px_rgba(16,24,40,0.07)]">
              <div className="grid grid-cols-2 gap-4">
                <div className="overflow-hidden rounded-2xl border border-[#EAECF0] bg-[#F9FAFB]">
                  <div className="border-b border-[#EAECF0] bg-white px-3 py-2 text-[11.5px] font-semibold text-[#475467]">
                    Before
                  </div>
                  <img
                    src={demoBefore}
                    alt="Original shopper photo"
                    className="h-[240px] w-full object-cover object-top"
                  />
                </div>
                <div className="overflow-hidden rounded-2xl border border-[#D1E0FF] bg-[#F9FBFF]">
                  <div className="flex items-center justify-between border-b border-[#D1E0FF] bg-white px-3 py-2 text-[11.5px] font-semibold text-[#155EEF]">
                    <span className="inline-flex items-center gap-1">
                      <Sparkles className="h-3.5 w-3.5" />
                      AI Try-On
                    </span>
                    <span>Size M</span>
                  </div>
                  <img
                    src={demoAfter}
                    alt="AI Photo Try-On preview"
                    className="h-[240px] w-full object-cover object-top"
                  />
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="flex items-center gap-2.5 rounded-xl border border-[#EAECF0] bg-[#FCFCFD] p-3">
                  <ShieldCheck className="h-5 w-5 shrink-0 text-[#155EEF]" />
                  <div>
                    <p className="text-[12.5px] font-semibold text-[#101828]">Size Guard Verified</p>
                    <p className="text-[11px] text-[#667085]">Low return-risk fit</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 rounded-xl border border-[#EAECF0] bg-[#FCFCFD] p-3">
                  <Layers className="h-5 w-5 shrink-0 text-[#155EEF]" />
                  <div>
                    <p className="text-[12.5px] font-semibold text-[#101828]">Complete Your Look</p>
                    <p className="text-[11px] text-[#667085]">2 matching items ready</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
