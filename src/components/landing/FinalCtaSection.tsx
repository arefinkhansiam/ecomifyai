import { Link } from "@tanstack/react-router";
import { SkyBackdrop } from "./SkyBackdrop";

export function FinalCtaSection() {
  return (
    <section>
      <SkyBackdrop scrim className="py-20 lg:py-24">
        <div className="mx-auto max-w-[760px] px-5 sm:px-8 text-center">
          <h2 className="text-[28px] sm:text-[38px] lg:text-[44px] font-bold leading-[1.12] tracking-[-0.025em] text-white">
            Give Every Customer a Better Way to Shop.
          </h2>
          <p className="mt-4 text-[16px] text-[#EFF6FF] max-w-xl mx-auto">
            Bring AI-powered clothing try-on to your online store and help customers shop with
            greater confidence.
          </p>
          <div className="mt-8">
            <Link
              to="/auth"
              search={{ mode: "signup" }}
              className="min-h-[44px] inline-flex items-center justify-center rounded-lg bg-[#111111] hover:bg-[#262626] text-white text-[14px] font-medium px-6 py-3 transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </SkyBackdrop>
    </section>
  );
}
