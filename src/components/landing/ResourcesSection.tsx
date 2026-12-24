import { useEffect, useState } from "react";
import { X } from "lucide-react";
import demoBefore from "@/assets/demo-before.jpg";
import demoAfter from "@/assets/demo-after.jpg";

type Article = {
  id: string;
  category: string;
  title: string;
  image: string;
  imageAlt: string;
  summary: string;
  body: string[];
};

const ARTICLES: Article[] = [
  {
    id: "virtual-tryon-fashion",
    category: "Guide",
    title: "How virtual try-on improves online fashion shopping.",
    image: demoAfter,
    imageAlt: "AI virtual try-on garment preview",
    summary:
      "Discover how AI Photo Try-On helps shoppers visualize clothing fit and reduce guesswork before checkout.",
    body: [
      "Static product galleries force shoppers to guess how a garment drapes on their body. AI Photo Try-On lets customers upload a single photo and preview the item directly on themselves.",
      "Merchants use existing catalog photography without producing complex 3D assets, while shoppers gain visual clarity before ordering.",
    ],
  },
  {
    id: "accurate-size-charts",
    category: "Tips",
    title: "Why accurate size charts matter.",
    image: demoBefore,
    imageAlt: "Garment sizing and measurement preparation",
    summary:
      "Help customers find the right fit with structured size charts, Smart Size, and Size Guard.",
    body: [
      "Inconsistent sizing across brands is one of the biggest causes of online apparel returns. Structured garment and body measurement charts give Smart Size the exact data it needs.",
      "With Size Guard, shoppers receive clear pre-checkout guidance if a selected size looks too tight or loose for their measurements.",
    ],
  },
  {
    id: "ai-fashion-ecommerce",
    category: "Trends",
    title: "How AI is changing fashion e-commerce.",
    image: demoAfter,
    imageAlt: "Modern AI-powered online fashion commerce",
    summary:
      "Explore how AI photo compositing, intelligent sizing, and outfit recommendations elevate modern storefronts.",
    body: [
      "Modern fashion storefronts combine visual try-on, size intelligence, and same-store outfit recommendations in a single customer flow.",
      "Easibie brings these capabilities together with one universal credit wallet and simple e-commerce integration.",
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
    <section id="resources" className="bg-white py-16 lg:py-24 border-t border-[#E4E4E7]">
      <div className="mx-auto max-w-[1140px] px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-[28px] sm:text-[36px] lg:text-[40px] font-bold leading-[1.14] tracking-[-0.025em] text-[#09090B]">
            Insights for better e-commerce.
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          {ARTICLES.map((article) => (
            <article
              key={article.id}
              onClick={() => setActiveArticle(article)}
              className="group cursor-pointer rounded-2xl border border-[#E4E4E7] bg-white overflow-hidden transition-all hover:border-[#D4D4D8] hover:shadow-sm"
            >
              <div className="h-44 bg-[#F4F4F5] overflow-hidden">
                <img
                  src={article.image}
                  alt={article.imageAlt}
                  className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
                  loading="lazy"
                />
              </div>
              <div className="p-5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
                  {article.category}
                </span>
                <h3 className="mt-1.5 text-[16px] font-bold leading-snug text-[#09090B] group-hover:text-[#155EEF] transition-colors">
                  {article.title}
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[#52525B] m-0">
                  {article.summary}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>

      {activeArticle && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setActiveArticle(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#155EEF]">
                  {activeArticle.category}
                </span>
                <h3 className="text-[19px] font-bold text-[#09090B] mt-1 m-0">
                  {activeArticle.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label="Close article"
                className="p-1.5 rounded-lg border border-[#E4E4E7] text-[#52525B] hover:bg-[#F4F4F5]"
              >
                <X size={16} />
              </button>
            </div>
            <div className="space-y-3 text-[14px] leading-relaxed text-[#52525B]">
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
