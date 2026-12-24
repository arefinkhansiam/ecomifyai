import { Check, ArrowRight } from 'lucide-react';
import { MovingBorderButton, ShortTag } from '@/components/landing/BlueprintPrimitives';

export function FinalCtaSection() {
  return (
    <section className="relative w-full border-t border-dashed border-zinc-800 bg-[#000000] py-16 sm:py-20 lg:py-24 px-4 sm:px-8 lg:px-12 text-white overflow-hidden">
      {/* Subtle Easibie Blue Ambient Radial Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/4 -translate-x-1/2 w-[600px] h-[350px] bg-[#155EEF]/15 blur-[130px] rounded-full"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 right-1/4 translate-x-1/2 w-[600px] h-[350px] bg-[#60A5FA]/10 blur-[130px] rounded-full"
      />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="relative text-center max-w-2xl mx-auto">
          <h2 className="font-display text-3xl sm:text-4xl lg:text-[3.1rem] leading-[1.1] font-black tracking-[-0.03em]">
            <span className="bg-gradient-to-r from-zinc-100 via-white to-zinc-300 bg-clip-text text-transparent">
              One platform,
            </span>
            <br />
            <span className="font-editorial text-4xl sm:text-5xl lg:text-[3.4rem] italic font-normal bg-gradient-to-r from-[#93C5FD] via-white to-[#60A5FA] bg-clip-text text-transparent">
              built for confident shopping
            </span>
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-sm sm:text-base leading-relaxed text-zinc-400">
            Start free with 10 monthly credits, or launch Growth ($49/mo) for full Smart Size, Size
            Guard, Complete Your Look, and Shopify integration.
          </p>
        </div>

        <div className="relative mt-12 sm:mt-16 grid gap-6 sm:gap-8 md:grid-cols-2">
          {[
            {
              tag: 'Free Plan — $0/month',
              title: 'Start free in minutes',
              body: 'Upload up to 5 products, test AI Photo Try-On, and explore selected free e-commerce utility tools with 10 monthly credits.',
              points: [
                '10 monthly universal credits',
                'Up to 5 active products',
                'AI Photo Try-On included',
              ],
              cta: 'Get Started Free',
              to: '/signup',
              variant: 'dark-glass' as const,
            },
            {
              tag: 'Growth Plan — $49/month',
              title: 'Scale your storefront',
              body: 'Unlock 500 monthly credits, up to 50 products, Smart Size, Size Guard, Complete Your Look, custom branding, and Shopify sync.',
              points: [
                '500 monthly universal credits',
                'Smart Size, Size Guard & Complete Your Look',
                'Shopify integration & custom branding',
              ],
              cta: 'Choose Growth Plan',
              to: '/pricing',
              variant: 'easibie-blue' as const,
            },
          ].map((c) => (
            <div
              key={c.tag}
              className="rounded-3xl border border-zinc-800 bg-[#09090b] p-7 sm:p-9 flex flex-col justify-between"
            >
              <div>
                <ShortTag variant={c.variant === 'easibie-blue' ? 'blue' : 'sky'}>
                  {c.tag}
                </ShortTag>
                <h3 className="mt-5 font-display text-2xl sm:text-3xl font-black text-white">
                  {c.title}
                </h3>
                <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-zinc-400">
                  {c.body}
                </p>
                <ul className="mt-6 space-y-2.5">
                  {c.points.map((pt) => (
                    <li key={pt} className="flex items-center gap-2.5 text-sm text-zinc-300">
                      <Check className="size-4 shrink-0 text-[#60A5FA]" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8">
                <MovingBorderButton
                  to={c.to}
                  variant={c.variant}
                  size="md"
                  icon={<ArrowRight className="size-4 stroke-[2.5]" />}
                >
                  {c.cta}
                </MovingBorderButton>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
