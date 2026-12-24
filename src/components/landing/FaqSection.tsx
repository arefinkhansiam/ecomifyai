import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Plus, Minus, ArrowRight, HelpCircle } from 'lucide-react';
import { Shell, ShortTag, Heading, MovingBorderButton } from '@/components/landing/BlueprintPrimitives';

const FAQS = [
  {
    question: 'What is Easibie?',
    answer:
      'Easibie is an AI-powered e-commerce platform for clothing stores that combines AI Photo Try-On, Smart Size, Size Guard, Size Chart Management, Complete Your Look, and merchant utility tools in one workspace.',
  },
  {
    question: 'How does AI Photo Try-On work for shoppers?',
    answer:
      'A shopper opens your product try-on experience, uploads a clear photo of themselves, and sees an AI-generated preview of the garment along with before-and-after comparison modes.',
  },
  {
    question: 'Do customers need to create an Easibie account to try on clothes?',
    answer:
      'No. Customer-facing try-on pages and storefront embeds work directly without requiring shoppers to log in or sign up.',
  },
  {
    question: 'How does the Universal Credit Wallet work?',
    answer:
      'Every plan includes one shared monthly credit wallet. Credits are used transparently for AI Photo Try-On runs and credit-based e-commerce utility tools.',
  },
  {
    question: 'What is included in the Free Plan?',
    answer:
      'The Free Plan ($0/month) includes 10 monthly credits, up to 5 products, AI Photo Try-On, and selected free e-commerce utility tools.',
  },
  {
    question: 'How do Smart Size and Size Guard help reduce returns?',
    answer:
      'Smart Size recommends a size based on your actual garment size chart and shopper measurements, while Size Guard highlights potential fit tightness or looseness before checkout.',
  },
  {
    question: 'Can I reuse size charts across multiple products?',
    answer:
      'Yes. Inside Commerce & Sizing, you can paste size chart text, upload an image of an existing chart, edit tables, and assign saved charts across multiple products.',
  },
  {
    question: 'Which e-commerce stores does Easibie support?',
    answer:
      'Easibie supports Shopify store integration as well as direct hosted try-on links, QR codes, and embeddable storefront buttons for custom websites.',
  },
] as const;

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="bg-[#F8FAFC] text-[#101828] border-t border-dashed border-slate-200">
      <Shell className="px-6 py-16 sm:px-10 sm:py-24">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <ShortTag variant="sky">FAQ</ShortTag>
            <Heading top="Frequently Asked" bottom="Questions" className="mt-5" />
            <p className="mt-3 text-[15px] leading-[1.6] text-[#667085]">
              Clear answers about AI Photo Try-On, Smart Size, universal credits, and storefront
              setup.
            </p>

            <div className="surface-3d mt-7 rounded-2xl border border-slate-200 p-5 space-y-4">
              <div className="flex items-center gap-3">
                <span className="icon-3d-blue flex size-10 shrink-0 items-center justify-center rounded-xl text-white">
                  <HelpCircle className="size-5" />
                </span>
                <div>
                  <p className="text-[14px] font-bold text-[#101828]">Need onboarding help?</p>
                  <p className="text-[12.5px] text-[#667085]">
                    Explore our setup guides or reach out directly.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <MovingBorderButton
                  to="/signup"
                  variant="easibie-blue"
                  size="sm"
                  icon={<ArrowRight className="size-3.5 stroke-[2.5]" />}
                >
                  Get Started
                </MovingBorderButton>
                <Link
                  to="/help"
                  className="icon-3d-soft inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-[13px] font-semibold text-[#344054] transition-colors hover:text-[#155EEF]"
                >
                  Help Center
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3.5">
            {FAQS.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={faq.question}
                  className={`surface-3d rounded-2xl border transition-all duration-200 ${
                    isOpen
                      ? 'border-[#155EEF] shadow-[0_14px_32px_rgba(21,94,239,0.10)]'
                      : 'border-slate-200 hover:border-[#D1E0FF]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                  >
                    <span className="text-[15px] font-bold text-[#101828]">{faq.question}</span>
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-all ${
                        isOpen
                          ? 'icon-3d-blue text-white'
                          : 'icon-3d-soft border border-slate-200 text-[#475467]'
                      }`}
                    >
                      {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-[14px] leading-[1.6] text-[#667085]">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </Shell>
    </section>
  );
}
