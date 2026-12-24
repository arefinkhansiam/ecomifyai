import { Link } from '@tanstack/react-router';
import { ArrowRight } from 'lucide-react';

export function FinalCtaSection() {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[28px] bg-[#155EEF] px-6 py-12 text-center text-white shadow-[0_24px_60px_rgba(21,94,239,0.22)] sm:px-12 sm:py-16">
          <div className="relative mx-auto max-w-[680px]">
            <h2 className="text-[28px] font-bold leading-[1.15] tracking-[-0.025em] sm:text-[40px]">
              Give Every Shopper the Confidence to Buy
            </h2>
            <p className="mx-auto mt-3.5 max-w-[540px] text-[15.5px] leading-[1.6] text-white/85 sm:text-[17px]">
              Start with 10 free monthly credits, upload your first products, and launch AI Photo
              Try-On and Smart Size in minutes.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 rounded-[10px] bg-white px-6 py-3 text-[15px] font-semibold text-[#155EEF] transition-colors hover:bg-[#EEF4FF]"
              >
                Get Started Free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-[10px] border border-white/30 bg-white/10 px-6 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-white/20"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
