import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { SkyBackdrop } from "./SkyBackdrop";

export function FinalCtaSection() {
  return (
    <section>
      <SkyBackdrop scrim className="py-20 lg:py-24">
        <div className="mx-auto max-w-[780px] px-5 sm:px-8 text-center">
          <h2 className="text-[28px] sm:text-[38px] lg:text-[42px] font-bold leading-[1.12] tracking-[-0.025em] text-white">
            Transform your online shopping experience with Easibie.
          </h2>
          <p className="mt-4 text-[16px] text-[#EFF6FF] max-w-xl mx-auto">
            Give your customers a more confident way to discover, visualize and choose the right
            products.
          </p>
          <div className="mt-8">
            <Link
              to="/auth"
              search={{ mode: "signup" }}
              className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#0B0F17] hover:bg-[#171E2C] text-white text-[14px] font-semibold px-6 py-3 transition-colors shadow-lg"
            >
              Get Started <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </SkyBackdrop>
    </section>
  );
}
