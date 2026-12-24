import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Box,
  Upload,
  Layers,
  Palette,
  Ruler,
  Link as LinkIcon,
  Calculator,
  ShoppingBag,
  BarChart2,
  CreditCard,
  Wallet,
  Search,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Copy,
  Check,
  QrCode,
} from 'lucide-react';
import { EasibieLogo } from '@/components/EasibieLogo';
import { Shell, Node, ShortTag, Heading } from '@/components/landing/BlueprintPrimitives';

type DemoTab = 'overview' | 'products' | 'new-tryon' | 'sizing' | 'embed' | 'tools';

const BASE_SIZE_ROWS = [
  { size: 'S', chest: 92, shoulder: 42, length: 66, sleeve: 19 },
  { size: 'M', chest: 98, shoulder: 44, length: 69, sleeve: 20 },
  { size: 'L', chest: 104, shoulder: 46, length: 72, sleeve: 21 },
  { size: 'XL', chest: 110, shoulder: 48, length: 75, sleeve: 22 },
] as const;

export function DashboardShowcaseSection() {
  const [activeTab, setActiveTab] = useState<DemoTab>('overview');

  // Interactive Products state
  const [productStates, setProductStates] = useState([
    { id: 1, name: 'Classic Oxford Shirt', category: 'Shirts', price: '$54.00', tryOn: true, sizing: true },
    { id: 2, name: 'Heavyweight Fleece Hoodie', category: 'Hoodies', price: '$78.00', tryOn: true, sizing: true },
    { id: 3, name: 'Tailored Linen Blazer', category: 'Jackets', price: '$129.00', tryOn: true, sizing: false },
    { id: 4, name: 'Relaxed Cotton Chinos', category: 'Trousers', price: '$64.00', tryOn: false, sizing: true },
  ]);

  // Interactive Size Chart unit state
  const [unit, setUnit] = useState<'cm' | 'in'>('cm');

  // Interactive Embed & Share state
  const [btnColor, setBtnColor] = useState('#155EEF');
  const [showBrandOnQr, setShowBrandOnQr] = useState(true);
  const [copiedUrl, setCopiedUrl] = useState(false);

  // Interactive Profit Calculator state
  const [sellPrice, setSellPrice] = useState(54);
  const [unitCost, setUnitCost] = useState(18);
  const [shippingCost, setShippingCost] = useState(6);

  const netProfit = sellPrice - unitCost - shippingCost;
  const marginPct = sellPrice > 0 ? Math.round((netProfit / sellPrice) * 100) : 0;

  const toggleProductFeature = (id: number, key: 'tryOn' | 'sizing') => {
    setProductStates((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [key]: !p[key] } : p)),
    );
  };

  const formatMeasure = (cm: number) =>
    unit === 'cm' ? `${cm} cm` : `${(cm / 2.54).toFixed(1)} in`;

  return (
    <section className="bg-white text-[#101828] border-t border-dashed border-slate-200">
      <Shell className="relative px-4 py-16 sm:px-8 lg:px-10 sm:py-24">
        <Node className="left-0 top-0" />
        <div className="mx-auto max-w-[780px] text-center">
          <ShortTag>Live Interactive Demo</ShortTag>
          <Heading
            top="Experience the Real"
            bottom="Easibie Merchant Dashboard."
            className="mt-5 mx-auto"
          />
          <p className="mt-3 text-[15.5px] leading-[1.6] text-[#667085]">
            Click any sidebar module below to test Easibie&apos;s real merchant workflows—toggle
            product Try-On states, convert size chart units, customize your storefront button, or
            calculate SKU profit margins live.
          </p>
        </div>

        {/* Full-Width Real Easibie Dashboard Window */}
        <div className="surface-3d mt-12 overflow-hidden rounded-[26px] border border-slate-200/80 bg-white">
          {/* Top App Chrome */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-3.5">
            <div className="flex items-center gap-4">
              <EasibieLogo size="sm" />
              <div className="hidden md:flex items-center gap-2 rounded-full border border-slate-200 bg-[#FAFAFA] px-3 py-1.5 text-[12px] text-[#667085] w-[230px]">
                <Search className="size-3.5 text-[#98A2B3]" />
                <span>Search products, charts, tools...</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="icon-3d-blue inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11.5px] font-bold text-white">
                <Wallet className="size-3.5" />
                420 / 500 Credits
              </span>
              <span className="surface-3d hidden sm:inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-bold text-[#101828]">
                Growth Plan
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Real Easibie Dashboard Sidebar */}
            <aside className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-slate-200 bg-[#FAFAFA] p-4 space-y-5">
              <div>
                <p className="px-2.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#71717A]">
                  Core
                </p>
                <div className="mt-1.5 space-y-1">
                  {[
                    { id: 'overview' as const, label: 'Overview', icon: LayoutDashboard },
                    { id: 'products' as const, label: 'Products', icon: Box },
                    { id: 'new-tryon' as const, label: 'New Try-On', icon: Upload },
                  ].map((item) => {
                    const Icon = item.icon;
                    const active = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveTab(item.id)}
                        className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[12.5px] font-semibold transition-all cursor-pointer ${
                          active
                            ? 'icon-3d-blue text-white'
                            : 'text-[#52525B] hover:bg-white hover:text-[#09090B]'
                        }`}
                      >
                        <Icon className="size-4 shrink-0" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                  <div className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[12.5px] font-medium text-[#71717A]">
                    <Layers className="size-4 shrink-0" />
                    <span>Upsell</span>
                  </div>
                </div>
              </div>

              <div>
                <p className="px-2.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#71717A]">
                  Storefront
                </p>
                <div className="mt-1.5 space-y-1">
                  <div className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[12.5px] font-medium text-[#71717A]">
                    <Palette className="size-4 shrink-0" />
                    <span>Storefront</span>
                  </div>
                  {[
                    { id: 'sizing' as const, label: 'Commerce & Sizing', icon: Ruler },
                    { id: 'embed' as const, label: 'Embed & Share', icon: LinkIcon },
                    { id: 'tools' as const, label: 'Utility Tools', icon: Calculator },
                  ].map((item) => {
                    const Icon = item.icon;
                    const active = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveTab(item.id)}
                        className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[12.5px] font-semibold transition-all cursor-pointer ${
                          active
                            ? 'icon-3d-blue text-white'
                            : 'text-[#52525B] hover:bg-white hover:text-[#09090B]'
                        }`}
                      >
                        <Icon className="size-4 shrink-0" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                  <div className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[12.5px] font-medium text-[#71717A]">
                    <ShoppingBag className="size-4 shrink-0" />
                    <span>Store Integration</span>
                  </div>
                </div>
              </div>

              <div className="hidden lg:block">
                <p className="px-2.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#71717A]">
                  Insights &amp; Account
                </p>
                <div className="mt-1.5 space-y-1 text-[#71717A]">
                  <div className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[12.5px] font-medium">
                    <BarChart2 className="size-4 shrink-0" />
                    <span>Analytics</span>
                  </div>
                  <div className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[12.5px] font-medium">
                    <CreditCard className="size-4 shrink-0" />
                    <span>Billing</span>
                  </div>
                </div>
              </div>
            </aside>

            {/* Interactive Dashboard Main Canvas */}
            <div className="lg:col-span-9 bg-white p-5 sm:p-7 min-h-[430px]">
              <AnimatePresence mode="wait">
                {activeTab === 'overview' && (
                  <motion.div
                    key="overview"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.16 }}
                    className="space-y-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-[19px] font-bold text-[#09090B]">
                          Merchant Overview
                        </h3>
                        <p className="text-[13px] text-[#71717A]">
                          Real-time snapshot of your universal credit wallet, catalog, and try-on
                          readiness.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab('new-tryon')}
                        className="icon-3d-blue rounded-full px-4 py-2 text-[12px] font-bold text-white cursor-pointer"
                      >
                        + New Try-On Product
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div className="surface-3d rounded-2xl p-4">
                        <p className="text-[11.5px] font-semibold text-[#71717A]">
                          Universal Credit Wallet
                        </p>
                        <p className="mt-1 text-[24px] font-black text-[#09090B]">420 / 500</p>
                        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                          <div className="h-full w-[84%] rounded-full icon-3d-blue" />
                        </div>
                        <p className="mt-1.5 text-[11px] text-[#155EEF] font-semibold">
                          Shared across Try-On &amp; Tools
                        </p>
                      </div>

                      <div className="surface-3d rounded-2xl p-4">
                        <p className="text-[11.5px] font-semibold text-[#71717A]">
                          Active Catalog Products
                        </p>
                        <p className="mt-1 text-[24px] font-black text-[#09090B]">24 / 50</p>
                        <p className="mt-3 text-[11.5px] text-[#52525B]">
                          Growth Plan limit • Click <button type="button" onClick={() => setActiveTab('products')} className="font-bold text-[#155EEF] underline cursor-pointer">Products</button> to manage
                        </p>
                      </div>

                      <div className="surface-3d rounded-2xl p-4">
                        <p className="text-[11.5px] font-semibold text-[#71717A]">
                          Saved Size Charts
                        </p>
                        <p className="mt-1 text-[24px] font-black text-[#09090B]">12 Charts</p>
                        <p className="mt-3 text-[11.5px] text-[#52525B]">
                          Smart Size + Size Guard active
                        </p>
                      </div>
                    </div>

                    <div className="surface-3d rounded-2xl p-4">
                      <p className="text-[13px] font-bold text-[#09090B]">
                        Recent Credit Activity
                      </p>
                      <div className="mt-3 space-y-2">
                        {[
                          { action: 'AI Photo Try-On — Classic Oxford Shirt', cost: '-1 credit', time: '2m ago' },
                          { action: 'Size Chart Image OCR — Outerwear Chart', cost: '-1 credit', time: '18m ago' },
                          { action: 'Profit Margin Calculator Run', cost: 'Free (0 credits)', time: '1h ago' },
                        ].map((log) => (
                          <div
                            key={log.action}
                            className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5 text-[12.5px]"
                          >
                            <span className="font-medium text-[#09090B]">{log.action}</span>
                            <div className="flex items-center gap-3 shrink-0">
                              <span className="font-bold text-[#155EEF]">{log.cost}</span>
                              <span className="text-[11px] text-[#71717A]">{log.time}</span>
                            </div>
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
                    className="space-y-4"
                  >
                    <div>
                      <h3 className="text-[19px] font-bold text-[#09090B]">
                        Products Catalog (Click toggles to test)
                      </h3>
                      <p className="text-[13px] text-[#71717A]">
                        Enable or pause AI Photo Try-On and Smart Size per product in real time.
                      </p>
                    </div>

                    <div className="space-y-2.5">
                      {productStates.map((prod) => (
                        <div
                          key={prod.id}
                          className="surface-3d flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4"
                        >
                          <div>
                            <p className="text-[14px] font-bold text-[#09090B]">{prod.name}</p>
                            <p className="text-[12px] text-[#71717A]">
                              {prod.category} &bull; {prod.price}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => toggleProductFeature(prod.id, 'tryOn')}
                              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-bold transition-all cursor-pointer ${
                                prod.tryOn
                                  ? 'icon-3d-blue text-white'
                                  : 'border border-slate-200 bg-white text-[#71717A]'
                              }`}
                            >
                              <Sparkles className="size-3" />
                              AI Try-On: {prod.tryOn ? 'ON' : 'OFF'}
                            </button>

                            <button
                              type="button"
                              onClick={() => toggleProductFeature(prod.id, 'sizing')}
                              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-bold transition-all cursor-pointer ${
                                prod.sizing
                                  ? 'icon-3d-blue text-white'
                                  : 'border border-slate-200 bg-white text-[#71717A]'
                              }`}
                            >
                              <ShieldCheck className="size-3" />
                              Smart Size: {prod.sizing ? 'ON' : 'OFF'}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {activeTab === 'new-tryon' && (
                  <motion.div
                    key="new-tryon"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.16 }}
                    className="space-y-4"
                  >
                    <div>
                      <h3 className="text-[19px] font-bold text-[#09090B]">
                        New Try-On Product Setup
                      </h3>
                      <p className="text-[13px] text-[#71717A]">
                        Simple 4-step clothing setup—select category, upload image, add colors, and
                        assign an existing size chart.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {[
                        { step: 'Step 1 • Category', val: 'Shirts & Tops' },
                        { step: 'Step 2 • Universal Product Link', val: 'https://yourstore.com/products/oxford' },
                        { step: 'Step 3 • Available Colors', val: 'White, Sky Blue, Navy' },
                        { step: 'Step 4 • Existing Size Chart', val: 'Tops — Regular Fit (S, M, L, XL)' },
                      ].map((item) => (
                        <div key={item.step} className="surface-3d rounded-2xl p-4">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-[#155EEF]">
                            {item.step}
                          </p>
                          <p className="mt-1.5 text-[13.5px] font-semibold text-[#09090B] truncate">
                            {item.val}
                          </p>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {activeTab === 'sizing' && (
                  <motion.div
                    key="sizing"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.16 }}
                    className="space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-[19px] font-bold text-[#09090B]">
                          Commerce &amp; Sizing — Reusable Size Chart
                        </h3>
                        <p className="text-[13px] text-[#71717A]">
                          Switch between cm and inches below to inspect live measurement conversion.
                        </p>
                      </div>

                      <div className="surface-3d inline-flex rounded-full p-1">
                        {(['cm', 'in'] as const).map((u) => (
                          <button
                            key={u}
                            type="button"
                            onClick={() => setUnit(u)}
                            className={`rounded-full px-3.5 py-1 text-[12px] font-bold uppercase cursor-pointer ${
                              unit === u ? 'icon-3d-blue text-white' : 'text-[#52525B]'
                            }`}
                          >
                            {u}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="surface-3d overflow-hidden rounded-2xl">
                      <table className="w-full text-left text-[13px]">
                        <thead className="border-b border-slate-200 bg-[#FAFAFA] text-[#52525B]">
                          <tr>
                            <th className="px-4 py-3 font-bold">Size</th>
                            <th className="px-4 py-3 font-bold">Chest</th>
                            <th className="px-4 py-3 font-bold">Shoulder</th>
                            <th className="px-4 py-3 font-bold">Length</th>
                            <th className="px-4 py-3 font-bold">Sleeve</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {BASE_SIZE_ROWS.map((row) => (
                            <tr key={row.size}>
                              <td className="px-4 py-3 font-bold text-[#09090B]">{row.size}</td>
                              <td className="px-4 py-3 text-[#344054]">{formatMeasure(row.chest)}</td>
                              <td className="px-4 py-3 text-[#344054]">{formatMeasure(row.shoulder)}</td>
                              <td className="px-4 py-3 text-[#344054]">{formatMeasure(row.length)}</td>
                              <td className="px-4 py-3 text-[#344054]">{formatMeasure(row.sleeve)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'embed' && (
                  <motion.div
                    key="embed"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.16 }}
                    className="space-y-4"
                  >
                    <div>
                      <h3 className="text-[19px] font-bold text-[#09090B]">
                        Embed &amp; Share — Storefront Button &amp; QR
                      </h3>
                      <p className="text-[13px] text-[#71717A]">
                        Customize your Try-On button color and QR branding, or copy your hosted
                        try-on link.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="surface-3d rounded-2xl p-4 space-y-3">
                        <p className="text-[12px] font-bold text-[#09090B]">Button Accent Color</p>
                        <div className="flex items-center gap-2">
                          {['#155EEF', '#09090B', '#0F766E'].map((hex) => (
                            <button
                              key={hex}
                              type="button"
                              onClick={() => setBtnColor(hex)}
                              className="size-7 rounded-full border-2 border-white shadow cursor-pointer"
                              style={{
                                backgroundColor: hex,
                                outline: btnColor === hex ? '2px solid #155EEF' : 'none',
                              }}
                              aria-label={`Select color ${hex}`}
                            />
                          ))}
                        </div>
                        <div className="pt-2">
                          <span
                            className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-bold text-white shadow-md"
                            style={{ backgroundColor: btnColor }}
                          >
                            <Sparkles className="size-4" />
                            Try On with AI
                          </span>
                        </div>
                      </div>

                      <div className="surface-3d rounded-2xl p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#09090B]">
                            <QrCode className="size-4 text-[#155EEF]" />
                            QR Brand Overlay
                          </span>
                          <button
                            type="button"
                            onClick={() => setShowBrandOnQr((v) => !v)}
                            className="icon-3d-blue rounded-full px-3 py-1 text-[11px] font-bold text-white cursor-pointer"
                          >
                            {showBrandOnQr ? 'Logo & Name: ON' : 'Logo & Name: OFF'}
                          </button>
                        </div>

                        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-[12px]">
                          <span className="truncate text-[#52525B]">
                            easibie.com/ar/store/oxford-shirt
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setCopiedUrl(true);
                              setTimeout(() => setCopiedUrl(false), 1500);
                            }}
                            className="ml-2 inline-flex items-center gap-1 font-bold text-[#155EEF] cursor-pointer"
                          >
                            {copiedUrl ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                            {copiedUrl ? 'Copied' : 'Copy'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'tools' && (
                  <motion.div
                    key="tools"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.16 }}
                    className="space-y-4"
                  >
                    <div>
                      <h3 className="text-[19px] font-bold text-[#09090B]">
                        Utility Tools — Live Profit Margin Calculator (Free)
                      </h3>
                      <p className="text-[13px] text-[#71717A]">
                        Adjust the sliders below to calculate garment net profit and margin in real
                        time.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="surface-3d rounded-2xl p-4 space-y-3">
                        <div>
                          <div className="flex justify-between text-[12px] font-semibold">
                            <span>Selling Price</span>
                            <span className="text-[#155EEF]">${sellPrice}</span>
                          </div>
                          <input
                            type="range"
                            min={15}
                            max={200}
                            value={sellPrice}
                            onChange={(e) => setSellPrice(Number(e.target.value))}
                            className="mt-1 w-full accent-[#155EEF] cursor-pointer"
                          />
                        </div>
                        <div>
                          <div className="flex justify-between text-[12px] font-semibold">
                            <span>Garment Cost</span>
                            <span className="text-[#155EEF]">${unitCost}</span>
                          </div>
                          <input
                            type="range"
                            min={5}
                            max={100}
                            value={unitCost}
                            onChange={(e) => setUnitCost(Number(e.target.value))}
                            className="mt-1 w-full accent-[#155EEF] cursor-pointer"
                          />
                        </div>
                        <div>
                          <div className="flex justify-between text-[12px] font-semibold">
                            <span>Shipping &amp; Fees</span>
                            <span className="text-[#155EEF]">${shippingCost}</span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={30}
                            value={shippingCost}
                            onChange={(e) => setShippingCost(Number(e.target.value))}
                            className="mt-1 w-full accent-[#155EEF] cursor-pointer"
                          />
                        </div>
                      </div>

                      <div className="surface-3d rounded-2xl p-5 flex flex-col justify-between">
                        <div>
                          <p className="text-[12px] font-semibold text-[#71717A]">
                            Calculated Net Profit per Order
                          </p>
                          <p className="mt-2 text-[36px] font-black text-[#09090B]">
                            ${netProfit}
                          </p>
                        </div>
                        <div className="flex items-center justify-between border-t border-dashed border-slate-200 pt-3">
                          <span className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-[#155EEF]">
                            <CheckCircle2 className="size-4" />
                            Gross Margin
                          </span>
                          <span className="icon-3d-blue rounded-full px-3 py-1 text-[12px] font-bold text-white">
                            {marginPct}%
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </Shell>
    </section>
  );
}
