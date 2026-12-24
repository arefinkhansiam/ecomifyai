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
import { Shell, ShortTag, Heading } from '@/components/landing/BlueprintPrimitives';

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
    <section className="bg-[#09090b] text-white border-t border-dashed border-zinc-800">
      <Shell className="px-6 py-16 sm:px-10 sm:py-24">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-[660px]">
            <ShortTag variant="blue">
              <span className="inline-flex items-center gap-1.5">
                <Wrench className="size-3" />
                E-commerce Utility Tools
              </span>
            </ShortTag>
            <Heading
              top="Practical Tools Built"
              bottom="Right Into Your Workspace"
              className="mt-5"
            />
            <p className="mt-3 text-[15px] leading-[1.6] text-zinc-400">
              {UNIVERSAL_CREDIT_RULE_COPY}
            </p>
          </div>

          <Link
            to="/product/utility-tools"
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-zinc-700 bg-zinc-900 px-5 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:border-[#155EEF] hover:bg-[#155EEF]"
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
                className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-[#000000] p-5 transition-colors hover:border-[#155EEF]/60"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#155EEF]/15 text-[#60A5FA]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full bg-[#155EEF]/20 px-2.5 py-0.5 text-[11.5px] font-semibold text-[#93C5FD]">
                      {tool.credits}
                    </span>
                  </div>
                  <h3 className="mt-4 text-[16px] font-semibold text-white">{tool.name}</h3>
                  <p className="mt-1.5 text-[13.5px] leading-[1.55] text-zinc-400">
                    {tool.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-dashed border-zinc-800 pt-3 text-[12px] text-zinc-500">
                  <span>Availability</span>
                  <span className="font-medium text-zinc-300">{tool.access}</span>
                </div>
              </div>
            );
          })}
        </div>
      </Shell>
    </section>
  );
}
