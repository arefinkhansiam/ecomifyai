import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Plus, Minus, ArrowRight } from 'lucide-react';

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
  {
    question: 'Does Easibie require 3D models or GLB files?',
    answer:
      'No. Easibie works from standard 2D product photos and size charts, so merchants never need 3D modeling or manual asset rigging.',
  },
  {
    question: 'Can I upgrade or downgrade my subscription plan anytime?',
    answer:
      'Yes. You can switch between Free, Starter ($29/mo), Growth ($49/mo), and Scale ($99/mo) directly from your merchant billing settings.',
  },
] as const;

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="bg-[#F5F7FA] py-16 sm:py-24 border-t border-[#EAECF0]">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left Editorial Column */}
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D1E0FF] bg-[#EEF4FF] px-3 py-1 text-[12px] font-semibold text-[#155EEF]">
              FAQ
            </span>
            <h2 className="mt-4 text-[30px] font-bold leading-[1.15] tracking-[-0.025em] text-[#101828] sm:text-[40px]">
              Frequently Asked Questions
            </h2>
            <p className="mt-3 text-[15.5px] leading-[1.6] text-[#667085]">
              Clear answers about AI Photo Try-On, Smart Size, universal credits, and storefront
              setup.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 rounded-[10px] bg-[#155EEF] px-5 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-[#104BCC]"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/help"
                className="inline-flex items-center gap-2 rounded-[10px] border border-[#D0D5DD] bg-white px-5 py-3 text-[14px] font-semibold text-[#344054] transition-colors hover:bg-[#F9FAFB]"
              >
                Visit Help Center
              </Link>
            </div>
          </div>

          {/* Right Accordion Column */}
          <div className="lg:col-span-7 space-y-3">
            {FAQS.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={faq.question}
                  className={`rounded-2xl border bg-white transition-colors ${
                    isOpen ? 'border-[#D1E0FF] shadow-[0_6px_20px_rgba(21,94,239,0.06)]' : 'border-[#EAECF0]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                  >
                    <span className="text-[15px] font-semibold text-[#101828]">
                      {faq.question}
                    </span>
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                        isOpen ? 'bg-[#155EEF] text-white' : 'bg-[#F5F7FA] text-[#475467]'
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
      </div>
    </section>
  );
}
