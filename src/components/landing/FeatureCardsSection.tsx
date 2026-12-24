import {
  CheckCircle2,
  Link2,
  Ruler,
  ShieldCheck,
  Shirt,
  ShoppingBag,
  Sparkles,
  Table2,
} from "lucide-react";
import demoBefore from "@/assets/demo-before.jpg";
import demoAfter from "@/assets/demo-after.jpg";
import { EasibieLogo } from "@/components/EasibieLogo";

export function FeatureCardsSection() {
  return (
    <section id="features" className="bg-white py-16 lg:py-24">
      <div className="mx-auto max-w-[1140px] px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-[28px] sm:text-[36px] lg:text-[40px] font-bold leading-[1.14] tracking-[-0.025em] text-[#09090B]">
            Powerful features for your e-commerce business.
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* 1. AI Photo Try-On */}
          <article className="rounded-2xl border border-[#E4E4E7] bg-[#F8FAFC] p-6 flex flex-col justify-between">
            <div className="mb-5 rounded-xl border border-[#E4E4E7] bg-white p-3 flex items-center justify-center gap-3 h-36 overflow-hidden">
              <img
                src={demoBefore}
                alt="Customer original photo"
                className="h-28 w-20 rounded-lg object-cover object-top border border-[#E4E4E7]"
                loading="lazy"
              />
              <span className="text-[12px] font-bold text-[#155EEF]">→</span>
              <img
                src={demoAfter}
                alt="AI Photo Try-On generated outfit"
                className="h-28 w-20 rounded-lg object-cover object-top border border-[#DBEAFE]"
                loading="lazy"
              />
            </div>
            <div>
              <div className="flex items-center gap-2 text-[#09090B]">
                <Shirt size={16} className="text-[#155EEF]" aria-hidden="true" />
                <h3 className="text-[16px] font-bold m-0">AI Photo Try-On</h3>
              </div>
              <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[#52525B] m-0">
                Let customers visualize clothing with AI-generated try-on images.
              </p>
            </div>
          </article>

          {/* 2. Smart Size */}
          <article className="rounded-2xl border border-[#E4E4E7] bg-[#F8FAFC] p-6 flex flex-col justify-between">
            <div className="mb-5 rounded-xl border border-[#E4E4E7] bg-white p-4 h-36 flex flex-col justify-center gap-3">
              <div className="flex items-center justify-center gap-2">
                {["S", "M", "L", "XL"].map((s) => (
                  <span
                    key={s}
                    className={`px-3 py-1 rounded-lg text-[12px] font-semibold border ${
                      s === "M"
                        ? "border-[#155EEF] bg-[#EEF4FF] text-[#155EEF]"
                        : "border-[#E4E4E7] bg-white text-[#52525B]"
                    }`}
                  >
                    {s}
                  </span>
                ))}
              </div>
              <div className="text-center text-[11.5px] text-[#52525B]">
                Recommended: <strong className="text-[#09090B]">M</strong> · Regular fit
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2 text-[#09090B]">
                <Ruler size={16} className="text-[#155EEF]" aria-hidden="true" />
                <h3 className="text-[16px] font-bold m-0">Smart Size</h3>
              </div>
              <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[#52525B] m-0">
                Help shoppers find their perfect size with smart recommendations.
              </p>
            </div>
          </article>

          {/* 3. Size Guard */}
          <article className="rounded-2xl border border-[#E4E4E7] bg-[#F8FAFC] p-6 flex flex-col justify-between">
            <div className="mb-5 rounded-xl border border-[#E4E4E7] bg-white p-4 h-36 flex flex-col items-center justify-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-[12.5px] font-semibold text-emerald-700">
                <CheckCircle2 size={14} aria-hidden="true" /> Perfect Fit
              </span>
              <span className="text-[11.5px] text-[#52525B] text-center">
                Pre-checkout check flags sizes that look too tight or loose
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2 text-[#09090B]">
                <ShieldCheck size={16} className="text-[#155EEF]" aria-hidden="true" />
                <h3 className="text-[16px] font-bold m-0">Size Guard</h3>
              </div>
              <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[#52525B] m-0">
                Reduce returns with intelligent fit guidance.
              </p>
            </div>
          </article>

          {/* 4. Size Chart Management */}
          <article className="rounded-2xl border border-[#E4E4E7] bg-[#F8FAFC] p-6 flex flex-col justify-between">
            <div className="mb-5 rounded-xl border border-[#E4E4E7] bg-white p-3.5 h-36 flex flex-col justify-center">
              <div className="grid grid-cols-3 text-[11px] font-semibold text-[#71717A] border-b border-[#E4E4E7] pb-1.5">
                <span>Size</span>
                <span>Chest</span>
                <span>Length</span>
              </div>
              <div className="grid grid-cols-3 text-[12px] text-[#09090B] py-1.5 border-b border-[#F4F4F5]">
                <span className="font-semibold">S</span>
                <span>96 cm</span>
                <span>68 cm</span>
              </div>
              <div className="grid grid-cols-3 text-[12px] text-[#09090B] pt-1.5">
                <span className="font-semibold">M</span>
                <span>102 cm</span>
                <span>70 cm</span>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2 text-[#09090B]">
                <Table2 size={16} className="text-[#155EEF]" aria-hidden="true" />
                <h3 className="text-[16px] font-bold m-0">Size Chart Management</h3>
              </div>
              <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[#52525B] m-0">
                Create and manage product size charts easily.
              </p>
            </div>
          </article>

          {/* 5. Complete Your Look */}
          <article className="rounded-2xl border border-[#E4E4E7] bg-[#F8FAFC] p-6 flex flex-col justify-between">
            <div className="mb-5 rounded-xl border border-[#E4E4E7] bg-white p-3.5 h-36 flex items-center justify-center gap-3">
              {["Overshirt", "Trousers", "Jacket"].map((item) => (
                <div
                  key={item}
                  className="w-20 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-2 text-center"
                >
                  <div className="w-8 h-8 rounded-md bg-[#EEF4FF] text-[#155EEF] grid place-items-center mx-auto">
                    <Shirt size={14} />
                  </div>
                  <div className="mt-1.5 text-[10.5px] font-medium text-[#09090B] truncate">
                    {item}
                  </div>
                </div>
              ))}
            </div>
            <div>
              <div className="flex items-center gap-2 text-[#09090B]">
                <Sparkles size={16} className="text-[#155EEF]" aria-hidden="true" />
                <h3 className="text-[16px] font-bold m-0">Complete Your Look</h3>
              </div>
              <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[#52525B] m-0">
                Recommend complementary products to boost sales.
              </p>
            </div>
          </article>

          {/* 6. E-commerce Integration */}
          <article className="rounded-2xl border border-[#E4E4E7] bg-[#F8FAFC] p-6 flex flex-col justify-between">
            <div className="mb-5 rounded-xl border border-[#E4E4E7] bg-white p-4 h-36 flex items-center justify-center gap-4">
              <div className="w-12 h-12 rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] grid place-items-center text-emerald-600">
                <ShoppingBag size={20} aria-hidden="true" />
              </div>
              <span className="text-[16px] font-bold text-[#71717A]">+</span>
              <div className="w-12 h-12 rounded-xl border border-[#DBEAFE] bg-[#EEF4FF] grid place-items-center">
                <EasibieLogo size="sm" showText={false} />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2 text-[#09090B]">
                <Link2 size={16} className="text-[#155EEF]" aria-hidden="true" />
                <h3 className="text-[16px] font-bold m-0">E-commerce Integration</h3>
              </div>
              <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[#52525B] m-0">
                Connect your store and manage products seamlessly.
              </p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
