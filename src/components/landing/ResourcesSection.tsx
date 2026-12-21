import { useEffect, useState } from "react";
import { ArrowUpRight, X } from "lucide-react";
import { motion } from "framer-motion";
import demoBefore from "@/assets/demo-before.jpg";
import demoAfter from "@/assets/demo-after.jpg";

type Article = {
  id: string;
  category: string;
  readTime: string;
  title: string;
  image: string;
  imageAlt: string;
  summary: string;
  body: string[];
};

const ARTICLES: Article[] = [
  {
    id: "future-tryon",
    category: "Product Visualisation",
    readTime: "3 min read",
    title: "The Future of Virtual Try-On in E-commerce",
    image: demoAfter,
    imageAlt: "Virtual try-on preview showing garment fit on shopper photo",
    summary:
      "Why browser-based photo compositing removes the friction of 3D asset pipelines for everyday retail teams.",
    body: [
      "For years, virtual try-on required bespoke 3D scans, studio rigs, and native mobile app downloads. Most small and mid-sized stores never shipped it because producing 3D meshes for hundreds of seasonal SKUs was too slow.",
      "Modern image-to-image compositing flips that workflow: merchants upload the product photos they already shoot for their catalog, and shoppers preview those items using a single photo directly in their mobile browser.",
      "Instead of maintaining separate 3D pipelines, teams can launch interactive product pages in minutes and measure actual shopper engagement per SKU.",
    ],
  },
  {
    id: "ai-discovery",
    category: "AI & Commerce",
    readTime: "4 min read",
    title: "How AI Is Changing Product Discovery",
    image: demoBefore,
    imageAlt: "Garment photography prepared for AI product discovery",
    summary:
      "Moving beyond static product grids toward interactive, shopper-initiated previews.",
    body: [
      "Traditional product pages ask shoppers to imagine how a shirt drapes, how frames sit on their face, or whether an armchair fits a room corner.",
      "When shoppers can test a product against their own photo right inside the product page, discovery becomes active rather than passive.",
      "Merchants also gain clearer signals: tracking which items get opened, tried on, liked, or shared reveals what catches shopper attention before checkout.",
    ],
  },
  {
    id: "why-visualisation",
    category: "Merchandising",
    readTime: "3 min read",
    title: "Why Product Visualisation Matters",
    image: "/easibie-icon.svg",
    imageAlt: "Easibie platform visual identity",
    summary:
      "How clear visual context helps shoppers compare options and feel confident about what they are ordering.",
    body: [
      "Online shoppers cannot pick up fabric or walk around furniture in person. Every uncertainty around proportion, colour, or styling adds hesitation.",
      "Giving customers a personalised preview alongside standard product photography bridges that gap without requiring extra apps or accounts.",
      "Combined with scannable QR codes on packaging or lookbooks, merchants can connect offline browsing directly to an interactive digital preview.",
    ],
  },
];

export function ResourcesSection() {
  const [activeArticle, setActiveArticle] = useState<Article | null>(null);

  useEffect(() => {
    if (!activeArticle) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveArticle(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeArticle]);

  return (
    <section id="resources" className="bg-white py-20 lg:py-24 border-t border-[#E8EBF0]">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-[28px] sm:text-[36px] lg:text-[40px] font-bold leading-[1.14] tracking-[-0.025em] text-[#111111]">
              Insights for better online shopping.
            </h2>
            <p className="mt-3 text-[16px] text-[#595959] max-w-xl">
              Editorial notes on interactive merchandising, AI photo try-on workflows, and storefront
              integration.
            </p>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          {ARTICLES.map((article, idx) => (
            <motion.article
              key={article.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              className="group flex flex-col"
            >
              <button
                type="button"
                onClick={() => setActiveArticle(article)}
                className="text-left flex flex-col h-full rounded-xl border border-[#E8EBF0] bg-white overflow-hidden hover:border-[#155EEF] hover:shadow-[0_12px_32px_-18px_rgba(21,94,239,0.28)] transition-all"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#F6F7F9] border-b border-[#E8EBF0]">
                  <img
                    src={article.image}
                    alt={article.imageAlt}
                    width={480}
                    height={300}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-[12px]">
                      <span className="font-semibold text-[#155EEF]">{article.category}</span>
                      <span className="text-[#595959]">· {article.readTime}</span>
                    </div>
                    <h3 className="mt-2.5 text-[18px] font-semibold text-[#111111] leading-snug group-hover:text-[#155EEF] transition-colors">
                      {article.title}
                    </h3>
                    <p className="mt-2 text-[14px] text-[#595959] leading-relaxed">
                      {article.summary}
                    </p>
                  </div>
                  <div className="mt-4 inline-flex items-center gap-1 text-[13px] font-medium text-[#111111]">
                    <span>Read note</span>
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </div>
                </div>
              </button>
            </motion.article>
          ))}
        </div>
      </div>

      {/* Accessible editorial reader dialog */}
      {activeArticle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="article-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setActiveArticle(null)}
        >
          <div
            className="w-full max-w-xl rounded-2xl bg-white border border-[#E8EBF0] p-6 sm:p-8 shadow-2xl max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-[12px] font-semibold text-[#155EEF]">
                  {activeArticle.category} · {activeArticle.readTime}
                </div>
                <h3
                  id="article-dialog-title"
                  className="mt-1.5 text-[22px] font-bold text-[#111111] leading-snug"
                >
                  {activeArticle.title}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close article"
                onClick={() => setActiveArticle(null)}
                className="w-10 h-10 rounded-lg border border-[#E8EBF0] grid place-items-center text-[#111111] hover:bg-[#F6F7F9] shrink-0"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <div className="mt-5 space-y-4 text-[15px] leading-[1.65] text-[#595959]">
              {activeArticle.body.map((para, i) => (
                <p key={i} className="m-0">
                  {para}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
