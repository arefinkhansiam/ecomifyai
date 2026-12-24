import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Shirt,
  Table2,
  Wrench,
  CheckCircle2,
  Wallet,
  Package,
  Calendar,
} from 'lucide-react';
import { EasibieLogo } from '@/components/EasibieLogo';
import { Shell, ShortTag, Heading } from '@/components/landing/BlueprintPrimitives';

const HIGHLIGHTS = [
  'Unified credit wallet across AI Photo Try-On and Utility Tools',
  'Centralized product catalog with reusable size charts',
  'Direct Shopify integration and embeddable storefront button',
  'Clean merchant dashboard built for daily store operations',
] as const;

type WorkspaceTab = 'overview' | 'products' | 'size-charts' | 'tools';

export function DashboardShowcaseSection() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('overview');

  return (
    <section className="bg-[#F8FAFC] text-[#101828] border-t border-dashed border-slate-200">
      <Shell className="px-6 py-16 sm:px-10 sm:py-24">
        <div className="mx-auto max-w-[760px] text-center">
          <ShortTag variant="sky">Merchant Workspace</ShortTag>
          <Heading
            top="One Platform."
            bottom="A Better Shopping Experience."
            className="mt-5 mx-auto"
          />
          <p className="mt-3 text-[15.5px] leading-[1.6] text-[#667085]">
            Explore the merchant workspace below—switch tabs to inspect credit tracking, catalog
            readiness, reusable size charts, and utility tools.
          </p>
        </div>

        <div className="mt-12 overflow-hidden rounded-[22px] border border-slate-200 bg-white shadow-[0_20px_56px_rgba(16,24,40,0.07)]">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-5 flex flex-col justify-between border-b border-dashed border-slate-200 bg-[#FCFCFD] p-7 sm:p-10 lg:border-b-0 lg:border-r">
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
                    className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[12px] font-medium text-[#344054]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 bg-white p-5 sm:p-8">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-[#F8FAFC]">
                <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
                  <EasibieLogo size="sm" />
                  <span className="rounded-full bg-[#EEF4FF] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#155EEF]">
                    Growth Plan
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12">
                  <div className="sm:col-span-4 border-b sm:border-b-0 sm:border-r border-slate-200 bg-white p-3 flex sm:flex-col gap-1 overflow-x-auto">
                    {[
                      { id: 'overview' as const, label: 'Overview', icon: LayoutDashboard },
                      { id: 'products' as const, label: 'Products', icon: Shirt },
                      { id: 'size-charts' as const, label: 'Size Charts', icon: Table2 },
                      { id: 'tools' as const, label: 'Utility Tools', icon: Wrench },
                    ].map((nav) => {
                      const Icon = nav.icon;
                      const active = activeTab === nav.id;
                      return (
                        <button
                          key={nav.id}
                          type="button"
                          onClick={() => setActiveTab(nav.id)}
                          className={`flex shrink-0 items-center gap-2 rounded-lg px-2.5 py-2 text-[12.5px] font-medium transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#155EEF] text-white font-semibold'
                              : 'text-[#475467] hover:bg-[#F8FAFC] hover:text-[#101828]'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                          <span>{nav.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="sm:col-span-8 p-4 min-h-[260px]">
                    <AnimatePresence mode="wait">
                      {activeTab === 'overview' && (
                        <motion.div
                          key="overview"
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.16 }}
                          className="space-y-4"
                        >
                          <div className="grid grid-cols-3 gap-2.5">
                            <div className="rounded-xl border border-slate-200 bg-white p-3">
                              <div className="flex items-center gap-1.5 text-[11px] text-[#667085]">
                                <Wallet className="h-3.5 w-3.5 text-[#155EEF]" />
                                Credits
                              </div>
                              <p className="mt-1 text-[16px] font-bold text-[#101828]">420 / 500</p>
                            </div>
                            <div className="rounded-xl border border-slate-200 bg-white p-3">
                              <div className="flex items-center gap-1.5 text-[11px] text-[#667085]">
                                <Package className="h-3.5 w-3.5 text-[#155EEF]" />
                                Products
                              </div>
                              <p className="mt-1 text-[16px] font-bold text-[#101828]">24 / 50</p>
                            </div>
                            <div className="rounded-xl border border-slate-200 bg-white p-3">
                              <div className="flex items-center gap-1.5 text-[11px] text-[#667085]">
                                <Calendar className="h-3.5 w-3.5 text-[#155EEF]" />
                                Cycle
                              </div>
                              <p className="mt-1 text-[14px] font-bold text-[#101828]">Monthly</p>
                            </div>
                          </div>

                          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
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
                                  className="flex items-center justify-between rounded-lg border border-slate-200 bg-[#F8FAFC] px-2.5 py-2 text-[11.5px]"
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
                        </motion.div>
                      )}

                      {activeTab === 'products' && (
                        <motion.div
                          key="products"
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.16 }}
                          className="space-y-2.5"
                        >
                          {[
                            { name: 'Classic Oxford Shirt', cat: 'Shirts', status: 'Published' },
                            { name: 'Heavyweight Fleece Hoodie', cat: 'Hoodies', status: 'Published' },
                            { name: 'Tailored Linen Blazer', cat: 'Jackets', status: 'Ready' },
                          ].map((prod) => (
                            <div
                              key={prod.name}
                              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3"
                            >
                              <div>
                                <p className="text-[13px] font-semibold text-[#101828]">
                                  {prod.name}
                                </p>
                                <p className="text-[11.5px] text-[#667085]">
                                  {prod.cat} &bull; AI Photo Try-On + Smart Size
                                </p>
                              </div>
                              <span className="rounded-full bg-[#EEF4FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#155EEF]">
                                {prod.status}
                              </span>
                            </div>
                          ))}
                        </motion.div>
                      )}

                      {activeTab === 'size-charts' && (
                        <motion.div
                          key="size-charts"
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.16 }}
                          className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                        >
                          <div className="border-b border-slate-200 bg-[#F8FAFC] px-3.5 py-2 text-[12px] font-semibold text-[#101828]">
                            Tops &mdash; Regular Fit (cm)
                          </div>
                          <table className="w-full text-left text-[12px]">
                            <thead className="border-b border-slate-200 text-[#667085]">
                              <tr>
                                <th className="px-3.5 py-2">Size</th>
                                <th className="px-3.5 py-2">Chest</th>
                                <th className="px-3.5 py-2">Length</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 text-[#344054]">
                              {[
                                ['S', '92', '66'],
                                ['M', '98', '69'],
                                ['L', '104', '72'],
                                ['XL', '110', '75'],
                              ].map((r) => (
                                <tr key={r[0]}>
                                  <td className="px-3.5 py-2 font-semibold text-[#101828]">{r[0]}</td>
                                  <td className="px-3.5 py-2">{r[1]}</td>
                                  <td className="px-3.5 py-2">{r[2]}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </motion.div>
                      )}

                      {activeTab === 'tools' && (
                        <motion.div
                          key="tools"
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.16 }}
                          className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
                        >
                          {[
                            { name: 'Profit Margin Calculator', badge: 'Free', desc: 'Net profit per SKU' },
                            { name: 'Discount Calculator', badge: 'Free', desc: 'Bundle & margin check' },
                            { name: 'Size Chart Parser', badge: '1 Credit', desc: 'Paste text or image' },
                            { name: 'Product Copy Helper', badge: '1 Credit', desc: 'Clean fit descriptions' },
                          ].map((t) => (
                            <div
                              key={t.name}
                              className="rounded-xl border border-slate-200 bg-white p-3"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-[12.5px] font-semibold text-[#101828]">{t.name}</p>
                                <span className="rounded bg-[#EEF4FF] px-1.5 py-0.5 text-[10px] font-semibold text-[#155EEF]">
                                  {t.badge}
                                </span>
                              </div>
                              <p className="mt-1 text-[11.5px] text-[#667085]">{t.desc}</p>
                            </div>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Shell>
    </section>
  );
}
