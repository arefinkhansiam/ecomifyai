import { useState } from 'react';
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
  CheckCircle2,
} from 'lucide-react';
import { UNIVERSAL_CREDIT_RULE_COPY } from '@/lib/plans';
import { Shell, Node, ShortTag, Heading, MovingBorderButton } from '@/components/landing/BlueprintPrimitives';

const UTILITY_TOOLS = [
  {
    name: 'Profit Margin Calculator',
    description: 'Calculate garment cost, shipping, payment fees, and net margin before launching ads.',
    access: 'Free Plan & Paid',
    credits: 'Free • 0 credits',
    category: 'free' as const,
    outputTag: 'Net Margin %',
    icon: Calculator,
  },
  {
    name: 'Discount & Bundle Calculator',
    description: 'Model tiered discounts and bundle pricing without hurting store profitability.',
    access: 'Free Plan & Paid',
    credits: 'Free • 0 credits',
    category: 'free' as const,
    outputTag: 'Bundle ROI',
    icon: Percent,
  },
  {
    name: 'Size Chart Text & Image Parser',
    description: 'Convert pasted supplier tables or chart screenshots into structured size charts.',
    access: 'All Plans',
    credits: '1 credit / parse',
    category: 'credit' as const,
    outputTag: 'Structured Table',
    icon: Table2,
  },
  {
    name: 'Product Title & Copy Helper',
    description: 'Generate clean product titles and fit descriptions tailored for apparel pages.',
    access: 'Starter, Growth, Scale',
    credits: '1 credit / run',
    category: 'credit' as const,
    outputTag: 'Apparel Copy',
    icon: FileText,
  },
  {
    name: 'Product Image Optimizer',
    description: 'Prepare fast-loading, consistent garment images for your catalog and try-on.',
    access: 'Free Plan & Paid',
    credits: 'Free • 0 credits',
    category: 'free' as const,
    outputTag: 'Fast Web Assets',
    icon: ImageDown,
  },
  {
    name: 'SKU & Variant Tag Organizer',
    description: 'Standardize color, size, and category tags across your entire product catalog.',
    access: 'Starter, Growth, Scale',
    credits: 'Plan Included',
    category: 'free' as const,
    outputTag: 'Clean Taxonomy',
    icon: Tag,
  },
] as const;

type FilterTab = 'all' | 'free' | 'credit';

export function UtilityToolsShowcaseSection() {
  const [filter, setFilter] = useState<FilterTab>('all');

  const filteredTools = UTILITY_TOOLS.filter((tool) =>
    filter === 'all' ? true : tool.category === filter,
  );

  return (
    <section className="bg-white text-[#101828] border-t border-dashed border-slate-200">
      <Shell className="relative px-6 py-16 sm:px-10 sm:py-24">
        <Node className="left-0 top-0" />
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-[660px]">
            <ShortTag>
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
            <p className="mt-3 text-[15px] leading-[1.6] text-[#667085]">
              {UNIVERSAL_CREDIT_RULE_COPY}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              role="tablist"
              aria-label="Filter utility tools"
              className="surface-3d inline-flex items-center gap-1 rounded-full p-1"
            >
              {[
                { id: 'all' as const, label: 'All Tools' },
                { id: 'free' as const, label: 'Included Free' },
                { id: 'credit' as const, label: 'Credit Tools' },
              ].map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(tab.id)}
                    className={`rounded-full px-3.5 py-1.5 text-[12px] font-bold transition-all cursor-pointer ${
                      active
                        ? 'icon-3d-blue text-white'
                        : 'text-[#475467] hover:text-[#101828]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <MovingBorderButton
              to="/product/utility-tools"
              variant="easibie-blue"
              size="sm"
              icon={<ArrowRight className="size-3.5 stroke-[2.5]" />}
            >
              Explore All Tools
            </MovingBorderButton>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTools.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.name}
                to="/product/utility-tools"
                className="surface-3d group flex flex-col justify-between rounded-[22px] border-0 p-6 transition-all duration-200 hover:-translate-y-1"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF4FF] text-[#155EEF] group-hover:bg-[#155EEF] group-hover:text-white transition-colors">
                      <Icon className="h-5 w-5 stroke-[1.9]" />
                    </span>
                    <span className="icon-3d-blue rounded-full px-3 py-1 text-[11px] font-bold text-white">
                      {tool.credits}
                    </span>
                  </div>

                  <h3 className="mt-5 text-[17px] font-bold text-[#101828] group-hover:text-[#155EEF] transition-colors">
                    {tool.name}
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-[1.6] text-[#667085]">
                    {tool.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-dashed border-slate-200 pt-3.5 text-[12px]">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#155EEF]">
                    <CheckCircle2 className="size-3.5" />
                    {tool.outputTag}
                  </span>
                  <span className="font-semibold text-[#475467]">{tool.access}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </Shell>
    </section>
  );
}
