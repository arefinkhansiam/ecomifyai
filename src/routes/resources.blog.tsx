import { createFileRoute } from '@tanstack/react-router';
import { PublicPageLayout } from '@/components/landing/PublicPageLayout';

export const Route = createFileRoute('/resources/blog')({
  component: BlogPage,
});

const POSTS = [
  {
    category: 'AI Photo Try-On',
    title: 'How AI Photo Try-On Helps Clothing Shoppers Decide Faster',
    summary:
      'Static product photos rarely show how a garment drapes on different body types. Adding a quick photo try-on option gives shoppers visual clarity right on the product page.',
    readTime: '4 min read',
  },
  {
    category: 'Sizing & Fit',
    title: 'Why Reusable Size Charts Reduce Support Questions',
    summary:
      'Standardizing chest, shoulder, waist, and length tables across your catalog prevents inconsistent sizing and powers accurate Smart Size & Size Guard checks.',
    readTime: '5 min read',
  },
  {
    category: 'Merchandising',
    title: 'Using Complete Your Look Without Cluttering Product Pages',
    summary:
      'Recommending 1 to 3 matching items from your own store inside the try-on view keeps focus on the main garment while raising average items per session.',
    readTime: '3 min read',
  },
] as const;

function BlogPage() {
  return (
    <PublicPageLayout
      badge="Easibie Blog"
      title="Insights on AI Try-On & Fashion Sizing"
      description="Practical playbooks for e-commerce teams building higher-confidence apparel storefronts."
    >
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {POSTS.map((post) => (
              <article
                key={post.title}
                className="flex flex-col justify-between rounded-2xl border border-[#EAECF0] bg-[#FCFCFD] p-6"
              >
                <div>
                  <span className="rounded-full bg-[#EEF4FF] px-3 py-1 text-[11.5px] font-semibold text-[#155EEF]">
                    {post.category}
                  </span>
                  <h2 className="mt-4 text-[18px] font-semibold leading-[1.35] text-[#101828]">
                    {post.title}
                  </h2>
                  <p className="mt-2.5 text-[14px] leading-[1.6] text-[#667085]">{post.summary}</p>
                </div>
                <p className="mt-6 border-t border-[#EAECF0] pt-3 text-[12px] font-medium text-[#667085]">
                  {post.readTime}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </PublicPageLayout>
  );
}
