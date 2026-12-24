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
    <section className="bg-[#09090b] text-white border-t border-dashed border-zinc-800">
      <Shell className="px-6 py-16 sm:px-10 sm:py-24">
        <div className="mx-auto max-w-[760px] text-center">
          <ShortTag variant="sky">Merchant Workspace</ShortTag>
          <Heading
            top="One Platform."
            bottom="A Better Shopping Experience."
            className="mt-5 mx-auto"
          />
          <p className="mt-3 text-[15.5px] leading-[1.6] text-zinc-400">
            Explore the merchant workspace below—switch tabs to inspect credit tracking, catalog
            readiness, reusable size charts, and utility tools.
          </p>
        </div>

        <div className="mt-12 overflow-hidden rounded-[22px] border border-zinc-800 bg-[#000000] shadow-[0_24px_72px_rgba(0,0,0,0.85)]">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Editorial Summary */}
            <div className="lg:col-span-5 flex flex-col justify-between border-b border-dashed border-zinc-800 bg-[#050507] p-7 sm:p-10 lg:border-b-0 lg:border-r">
              <div>
                <h3 className="text-[22px] font-bold tracking-[-0.02em] text-white">
                  Built for clarity from day one
                </h3>
                <p className="mt-2.5 text-[14.5px] leading-[1.6] text-zinc-400">
                  Every plan shares one transparent credit wallet. Track remaining credits, active
                  products, and utility tool usage at a glance.
                </p>

                <ul className="mt-6 space-y-3">
                  {HIGHLIGHTS.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-[14px] text-zinc-300">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#60A5FA]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 flex flex-wrap gap-2">
                {['AI Photo Try-On', 'Smart Size', 'Size Guard', 'Utility Tools'].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1 text-[12px] font-medium text-zinc-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Right Interactive Dashboard UI Preview */}
            <div className="lg:col-span-7 bg-[#000000] p-5 sm:p-8">
              <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-[#09090b]">
                <div className="flex items-center justify-between border-b border-zinc-800 bg-black px-4 py-3">
                  <EasibieLogo size="sm" textColor="#FFFFFF" />
                  <span className="rounded-full bg-[#155EEF]/20 px-2.5 py-0.5 text-[11.5px] font-semibold text-[#93C5FD]">
                    Growth Plan
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12">
                  <div className="sm:col-span-4 border-b sm:border-b-0 sm:border-r border-zinc-800 bg-black p-3 flex sm:flex-col gap-1 overflow-x-auto">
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
                              : 'text-zinc-400 hover:bg-white/5 hover:text-white'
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
                            <div className="rounded-xl border border-zinc-800 bg-black p-3">
                              <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
                                <Wallet className="h-3.5 w-3.5 text-[#60A5FA]" />
                                Credits
                              </div>
                              <p className="mt-1 text-[16px] font-bold text-white">420 / 500</p>
                            </div>
                            <div className="rounded-xl border border-zinc-800 bg-black p-3">
                              <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
                                <Package className="h-3.5 w-3.5 text-[#60A5FA]" />
                                Products
                              </div>
                              <p className="mt-1 text-[16px] font-bold text-white">24 / 50</p>
                            </div>
                            <div className="rounded-xl border border-zinc-800 bg-black p-3">
                              <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
                                <Calendar className="h-3.5 w-3.5 text-[#60A5FA]" />
                                Cycle
                              </div>
                              <p className="mt-1 text-[14px] font-bold text-white">Monthly</p>
                            </div>
                          </div>

                          <div className="rounded-xl border border-zinc-800 bg-black p-3.5">
                            <p className="text-[12px] font-semibold text-white">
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
                                  className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-2 text-[11.5px]"
                                >
                                  <span className="font-medium text-zinc-200 truncate">
                                    {tool.name}
                                  </span>
                                  <span className="ml-2 shrink-0 rounded bg-[#155EEF]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#93C5FD]">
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
                              className="flex items-center justify-between rounded-xl border border-zinc-800 bg-black p-3"
                            >
                              <div>
                                <p className="text-[13px] font-semibold text-white">{prod.name}</p>
                                <p className="text-[11.5px] text-zinc-400">
                                  {prod.cat} &bull; AI Photo Try-On + Smart Size
                                </p>
                              </div>
                              <span className="rounded-full bg-[#155EEF]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#93C5FD]">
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
                          className="overflow-hidden rounded-xl border border-zinc-800 bg-black"
                        >
                          <div className="border-b border-zinc-800 bg-zinc-950 px-3.5 py-2 text-[12px] font-semibold text-white">
                            Tops &mdash; Regular Fit (cm)
                          </div>
                          <table className="w-full text-left text-[12px]">
                            <thead className="border-b border-zinc-800 text-zinc-400">
                              <tr>
                                <th className="px-3.5 py-2">Size</th>
                                <th className="px-3.5 py-2">Chest</th>
                                <th className="px-3.5 py-2">Length</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-800 text-zinc-300">
                              {[
                                ['S', '92', '66'],
                                ['M', '98', '69'],
                                ['L', '104', '72'],
                                ['XL', '110', '75'],
                              ].map((r) => (
                                <tr key={r[0]}>
                                  <td className="px-3.5 py-2 font-semibold text-white">{r[0]}</td>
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
                              className="rounded-xl border border-zinc-800 bg-black p-3"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-[12.5px] font-semibold text-white">{t.name}</p>
                                <span className="rounded bg-[#155EEF]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#93C5FD]">
                                  {t.badge}
                                </span>
                              </div>
                              <p className="mt-1 text-[11.5px] text-zinc-400">{t.desc}</p>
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
