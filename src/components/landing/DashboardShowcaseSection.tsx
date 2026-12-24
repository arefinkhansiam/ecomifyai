import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Shirt,
  Sparkles,
  Table2,
  Store,
  Wrench,
  CheckCircle2,
  Wallet,
  Package,
  Calendar,
} from 'lucide-react';
import { EasibieLogo } from '@/components/EasibieLogo';

const HIGHLIGHTS = [
  'Unified credit wallet across AI Photo Try-On and Utility Tools',
  'Centralized product catalog with reusable size charts',
  'Direct Shopify integration and embeddable storefront button',
  'Clean merchant dashboard built for daily store operations',
] as const;

export function DashboardShowcaseSection() {
  return (
    <section className="bg-[#F5F7FA] py-16 sm:py-24 border-y border-[#EAECF0]">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[760px] text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D1E0FF] bg-[#EEF4FF] px-3 py-1 text-[12px] font-semibold text-[#155EEF]">
            Merchant Workspace
          </span>
          <h2 className="mt-4 text-[30px] font-bold leading-[1.15] tracking-[-0.025em] text-[#101828] sm:text-[40px]">
            One Platform. A Better Shopping Experience.
          </h2>
          <p className="mt-3 text-[16px] leading-[1.6] text-[#667085]">
            Manage AI Photo Try-On products, size charts, storefront branding, and utility tools
            from a single organized workspace.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="mt-12 overflow-hidden rounded-[24px] border border-[#EAECF0] bg-white shadow-[0_20px_56px_rgba(16,24,40,0.07)]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Editorial Summary */}
            <div className="lg:col-span-5 flex flex-col justify-between border-b border-[#EAECF0] bg-[#FCFCFD] p-7 sm:p-10 lg:border-b-0 lg:border-r">
              <div>
                <h3 className="text-[22px] font-bold tracking-[-0.02em] text-[#101828]">
                  Built for clarity from day one
                </h3>
                <p className="mt-2.5 text-[14.5px] leading-[1.6] text-[#667085]">
                  Every plan shares one transparent credit wallet. Track remaining credits, active
                  products, and utility tool usage at a glance.
                </p>

                <ul className="mt-6 space-y-3">
                  {HIGHLIGHTS.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-[14px] text-[#344054]">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#155EEF]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 flex flex-wrap gap-2">
                {['AI Photo Try-On', 'Smart Size', 'Size Guard', 'Utility Tools'].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[#EAECF0] bg-white px-3 py-1 text-[12px] font-medium text-[#344054]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Right Wide Dashboard UI Preview */}
            <div className="lg:col-span-7 bg-white p-5 sm:p-8">
              <div className="overflow-hidden rounded-2xl border border-[#EAECF0] bg-[#F9FAFB]">
                {/* Top App Bar */}
                <div className="flex items-center justify-between border-b border-[#EAECF0] bg-white px-4 py-3">
                  <EasibieLogo size="sm" />
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#EEF4FF] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#155EEF]">
                      Growth Plan
                    </span>
                    <span className="h-7 w-7 rounded-full bg-[#EAECF0]" />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12">
                  {/* Mini Nav */}
                  <div className="hidden sm:block sm:col-span-4 border-r border-[#EAECF0] bg-white p-3 space-y-1">
                    {[
                      { label: 'Overview', icon: LayoutDashboard, active: true },
                      { label: 'Products', icon: Shirt, active: false },
                      { label: 'New Try-On', icon: Sparkles, active: false },
                      { label: 'Size Charts', icon: Table2, active: false },
                      { label: 'Integrations', icon: Store, active: false },
                      { label: 'Utility Tools', icon: Wrench, active: false },
                    ].map((nav) => {
                      const Icon = nav.icon;
                      return (
                        <div
                          key={nav.label}
                          className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[12px] font-medium ${
                            nav.active ? 'bg-[#EEF4FF] text-[#155EEF]' : 'text-[#475467]'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                          <span>{nav.label}</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Stats + Tools */}
                  <div className="sm:col-span-8 p-4 space-y-4">
                    <div className="grid grid-cols-3 gap-2.5">
                      <div className="rounded-xl border border-[#EAECF0] bg-white p-3">
                        <div className="flex items-center gap-1.5 text-[11px] text-[#667085]">
                          <Wallet className="h-3.5 w-3.5 text-[#155EEF]" />
                          Credits
                        </div>
                        <p className="mt-1 text-[16px] font-bold text-[#101828]">420 / 500</p>
                      </div>
                      <div className="rounded-xl border border-[#EAECF0] bg-white p-3">
                        <div className="flex items-center gap-1.5 text-[11px] text-[#667085]">
                          <Package className="h-3.5 w-3.5 text-[#155EEF]" />
                          Products
                        </div>
                        <p className="mt-1 text-[16px] font-bold text-[#101828]">24 / 50</p>
                      </div>
                      <div className="rounded-xl border border-[#EAECF0] bg-white p-3">
                        <div className="flex items-center gap-1.5 text-[11px] text-[#667085]">
                          <Calendar className="h-3.5 w-3.5 text-[#155EEF]" />
                          Cycle
                        </div>
                        <p className="mt-1 text-[14px] font-bold text-[#101828]">Monthly</p>
                      </div>
                    </div>

                    <div className="rounded-xl border border-[#EAECF0] bg-white p-3.5">
                      <p className="text-[12px] font-semibold text-[#101828]">
                        Popular Utility Tools
                      </p>
                      <div className="mt-2.5 grid grid-cols-2 gap-2">
                        {[
                          { name: 'Profit Calculator', cost: 'Free' },
                          { name: 'Size Chart Parser', cost: '1 credit' },
                          { name: 'Product Copy Helper', cost: '1 credit' },
                          { name: 'Image Optimizer', cost: 'Free' },
                        ].map((tool) => (
                          <div
                            key={tool.name}
                            className="flex items-center justify-between rounded-lg border border-[#EAECF0] bg-[#FCFCFD] px-2.5 py-2 text-[11.5px]"
                          >
                            <span className="font-medium text-[#344054] truncate">
                              {tool.name}
                            </span>
                            <span className="ml-2 shrink-0 rounded bg-[#EEF4FF] px-1.5 py-0.5 text-[10px] font-semibold text-[#155EEF]">
                              {tool.cost}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
