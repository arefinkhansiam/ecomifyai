import { motion } from "framer-motion";
import {
  Camera,
  Shirt,
  Glasses,
  Sofa,
  Code2,
  BarChart3,
  Check,
} from "lucide-react";
import demoBefore from "@/assets/demo-before.jpg";
import demoAfter from "@/assets/demo-after.jpg";

export function FeatureCardsSection() {
  return (
    <section id="features" className="bg-white py-20 lg:py-24">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-[28px] sm:text-[36px] lg:text-[42px] font-bold leading-[1.14] tracking-[-0.025em] text-[#111111]">
            Make every product experience more engaging.
          </h2>
          <p className="mt-4 text-[16px] text-[#595959]">
            Give shoppers better ways to explore and visualise products while giving merchants the
            tools to understand engagement.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* 1. AI Virtual Try-On */}
          <motion.article
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.4 }}
            className="rounded-xl border border-[#E8EBF0] bg-[#F6F7F9] p-6 flex flex-col justify-between"
          >
            <div className="rounded-lg bg-white border border-[#E8EBF0] p-3 mb-6">
              <div className="grid grid-cols-2 gap-2">
                <img
                  src={demoBefore}
                  alt="Customer input photo"
                  width={160}
                  height={140}
                  className="w-full h-28 object-cover rounded-md"
                />
                <img
                  src={demoAfter}
                  alt="AI composited try-on output"
                  width={160}
                  height={140}
                  className="w-full h-28 object-cover rounded-md"
                />
              </div>
              <div className="mt-2.5 flex items-center justify-between text-[11px]">
                <span className="font-medium text-[#595959]">Photo Compositing</span>
                <span className="font-semibold text-[#155EEF]">Ready</span>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2 text-[#155EEF]">
                <Camera size={16} aria-hidden="true" />
                <span className="text-[12px] font-semibold">Core Studio</span>
              </div>
              <h3 className="mt-2 text-[18px] font-semibold text-[#111111]">AI Virtual Try-On</h3>
              <p className="mt-2 text-[14px] leading-[1.55] text-[#595959]">
                AI-powered product compositing that allows shoppers to preview products using their
                own photographs.
              </p>
            </div>
          </motion.article>

          {/* 2. Clothing Visualisation */}
          <motion.article
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.4, delay: 0.05 }}
            className="rounded-xl border border-[#E8EBF0] bg-[#F6F7F9] p-6 flex flex-col justify-between"
          >
            <div className="rounded-lg bg-white border border-[#E8EBF0] p-4 mb-6 space-y-2.5">
              <div className="text-[11px] font-semibold text-[#111111]">Supported Garments</div>
              {["Tops, shirts & outerwear", "Bottoms, trousers & skirts", "Multi-angle garment references"].map(
                (item) => (
                  <div
                    key={item}
                    className="flex items-center gap-2 rounded-md bg-[#F6F7F9] px-3 py-2 text-[12px] text-[#111111]"
                  >
                    <Check size={13} className="text-[#155EEF] shrink-0" aria-hidden="true" />
                    <span>{item}</span>
                  </div>
                ),
              )}
            </div>
            <div>
              <div className="flex items-center gap-2 text-[#155EEF]">
                <Shirt size={16} aria-hidden="true" />
                <span className="text-[12px] font-semibold">Apparel</span>
              </div>
              <h3 className="mt-2 text-[18px] font-semibold text-[#111111]">
                Clothing Visualisation
              </h3>
              <p className="mt-2 text-[14px] leading-[1.55] text-[#595959]">
                Let shoppers explore how clothing products may look on them through AI-generated
                previews.
              </p>
            </div>
          </motion.article>

          {/* 3. Accessories & Jewellery */}
          <motion.article
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="rounded-xl border border-[#E8EBF0] bg-[#F6F7F9] p-6 flex flex-col justify-between"
          >
            <div className="rounded-lg bg-white border border-[#E8EBF0] p-4 mb-6">
              <div className="text-[11px] font-semibold text-[#111111] mb-3">
                Category Subtypes
              </div>
              <div className="grid grid-cols-2 gap-2 text-[12px]">
                {["Eyewear", "Jewellery", "Watches & Bags", "Cosmetics"].map((tag) => (
                  <div
                    key={tag}
                    className="rounded-md border border-[#E8EBF0] px-2.5 py-2 font-medium text-[#111111] text-center"
                  >
                    {tag}
                  </div>
                ))}
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2 text-[#155EEF]">
                <Glasses size={16} aria-hidden="true" />
                <span className="text-[12px] font-semibold">Accessories</span>
              </div>
              <h3 className="mt-2 text-[18px] font-semibold text-[#111111]">
                Accessories & Jewellery
              </h3>
              <p className="mt-2 text-[14px] leading-[1.55] text-[#595959]">
                Create product visualisations for eyewear, jewellery, and accessories.
              </p>
            </div>
          </motion.article>

          {/* 4. Furniture Visualisation */}
          <motion.article
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="rounded-xl border border-[#E8EBF0] bg-[#F6F7F9] p-6 flex flex-col justify-between"
          >
            <div className="rounded-lg bg-white border border-[#E8EBF0] p-4 mb-6">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-[#111111]">Room Photo Mode</span>
                <span className="text-[#155EEF] font-medium">Furniture & Decor</span>
              </div>
              <div className="mt-3 rounded-md bg-[#F6F7F9] border border-[#E8EBF0] p-3 text-[12px] text-[#595959]">
                Shoppers upload a room photo and Easibie removes the product backdrop to composite
                the piece into their space.
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2 text-[#155EEF]">
                <Sofa size={16} aria-hidden="true" />
                <span className="text-[12px] font-semibold">Home & Living</span>
              </div>
              <h3 className="mt-2 text-[18px] font-semibold text-[#111111]">
                Furniture Visualisation
              </h3>
              <p className="mt-2 text-[14px] leading-[1.55] text-[#595959]">
                Help customers preview furniture within their own room photographs.
              </p>
            </div>
          </motion.article>

          {/* 5. Storefront Integration */}
          <motion.article
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="rounded-xl border border-[#E8EBF0] bg-[#F6F7F9] p-6 flex flex-col justify-between"
          >
            <div className="rounded-lg bg-white border border-[#E8EBF0] p-4 mb-6 space-y-2.5">
              <div className="text-[11px] font-semibold text-[#111111]">Deployment Options</div>
              <div className="rounded-md bg-[#111111] text-[#E8EBF0] px-3 py-2 font-mono text-[11px] truncate">
                {`<script src=".../widget.js" ... />`}
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#595959]">
                <span>Iframe · Direct Link</span>
                <span className="text-[#155EEF] font-medium">PNG QR Code</span>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2 text-[#155EEF]">
                <Code2 size={16} aria-hidden="true" />
                <span className="text-[12px] font-semibold">Embed & Share</span>
              </div>
              <h3 className="mt-2 text-[18px] font-semibold text-[#111111]">
                Storefront Integration
              </h3>
              <p className="mt-2 text-[14px] leading-[1.55] text-[#595959]">
                Embed product experiences directly into existing e-commerce storefronts.
              </p>
            </div>
          </motion.article>

          {/* 6. Smart Analytics */}
          <motion.article
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.4, delay: 0.25 }}
            className="rounded-xl border border-[#E8EBF0] bg-[#F6F7F9] p-6 flex flex-col justify-between"
          >
            <div className="rounded-lg bg-white border border-[#E8EBF0] p-4 mb-6">
              <div className="flex items-center justify-between text-[11px] mb-3">
                <span className="font-semibold text-[#111111]">Session Telemetry</span>
                <span className="text-[#595959]">CSV Export</span>
              </div>
              <div className="flex items-end gap-1.5 h-16" aria-hidden="true">
                {[30, 42, 38, 56, 65, 78, 90].map((h, idx) => (
                  <div
                    key={idx}
                    className="flex-1 rounded-t-sm"
                    style={{
                      height: `${h}%`,
                      background: idx === 6 ? "#155EEF" : "#E8EBF0",
                    }}
                  />
                ))}
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2 text-[#155EEF]">
                <BarChart3 size={16} aria-hidden="true" />
                <span className="text-[12px] font-semibold">Insights</span>
              </div>
              <h3 className="mt-2 text-[18px] font-semibold text-[#111111]">Smart Analytics</h3>
              <p className="mt-2 text-[14px] leading-[1.55] text-[#595959]">
                Track product views, try-on activity, interactions, and engagement.
              </p>
            </div>
          </motion.article>
        </div>
      </div>
    </section>
  );
}
