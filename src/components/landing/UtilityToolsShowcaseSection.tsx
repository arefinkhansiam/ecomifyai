import { Link } from '@tanstack/react-router';
import {
  Calculator,
  Table2,
  FileText,
  ImageDown,
  Tag,
  Percent,
  ArrowRight,
  Wrench,
} from 'lucide-react';
import { UNIVERSAL_CREDIT_RULE_COPY } from '@/lib/plans';

const UTILITY_TOOLS = [
  {
    name: 'Profit Margin Calculator',
    description: 'Calculate garment cost, shipping, fees, and net margin before launching ads.',
    access: 'Free Plan & Paid',
    credits: '0 credits',
    icon: Calculator,
  },
  {
    name: 'Discount & Bundle Calculator',
    description: 'Model tiered discounts and bundle pricing without hurting store margins.',
    access: 'Free Plan & Paid',
    credits: '0 credits',
    icon: Percent,
  },
  {
    name: 'Size Chart Text & Image Parser',
    description: 'Convert pasted supplier tables or chart screenshots into structured size charts.',
    access: 'All Plans',
    credits: '1 credit / parse',
    icon: Table2,
  },
  {
    name: 'Product Title & Copy Helper',
    description: 'Generate clean product titles and fit descriptions tailored for apparel pages.',
    access: 'Starter, Growth, Scale',
    credits: '1 credit / run',
    icon: FileText,
  },
  {
    name: 'Product Image Optimizer',
    description: 'Prepare fast-loading, consistent garment images for your catalog and try-on.',
    access: 'Free Plan & Paid',
    credits: '0 credits',
    icon: ImageDown,
  },
  {
    name: 'SKU & Variant Tag Organizer',
    description: 'Standardize color, size, and category tags across your product catalog.',
    access: 'Starter, Growth, Scale',
    credits: 'Included',
    icon: Tag,
  },
] as const;

export function UtilityToolsShowcaseSection() {
  return (
    <section className="bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-[660px]">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D1E0FF] bg-[#EEF4FF] px-3 py-1 text-[12px] font-semibold text-[#155EEF]">
              <Wrench className="h-3.5 w-3.5" />
              E-commerce Utility Tools
            </span>
            <h2 className="mt-4 text-[30px] font-bold leading-[1.15] tracking-[-0.025em] text-[#101828] sm:text-[40px]">
              Practical Tools Built Right Into Your Store Workspace
            </h2>
            <p className="mt-3 text-[15.5px] leading-[1.6] text-[#667085]">
              {UNIVERSAL_CREDIT_RULE_COPY}
            </p>
          </div>

          <Link
            to="/product/utility-tools"
            className="inline-flex shrink-0 items-center gap-2 rounded-[10px] border border-[#D0D5DD] bg-white px-4 py-2.5 text-[14px] font-semibold text-[#344054] transition-colors hover:bg-[#F9FAFB]"
          >
            Explore All Utility Tools
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {UTILITY_TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <div
                key={tool.name}
                className="flex flex-col justify-between rounded-2xl border border-[#EAECF0] bg-[#FCFCFD] p-5 transition-colors hover:border-[#D1E0FF] hover:bg-white"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF4FF] text-[#155EEF]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full bg-[#EEF4FF] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#155EEF]">
                      {tool.credits}
                    </span>
                  </div>
                  <h3 className="mt-4 text-[16px] font-semibold text-[#101828]">{tool.name}</h3>
                  <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[#667085]">
                    {tool.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#EAECF0] pt-3 text-[12px] text-[#667085]">
                  <span>Availability</span>
                  <span className="font-medium text-[#344054]">{tool.access}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
