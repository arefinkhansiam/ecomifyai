import { createFileRoute } from "@tanstack/react-router";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { LandingFooter } from "@/components/landing/LandingFooter";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service — Easibie" },
      { name: "description", content: "Terms of Service for Easibie." },
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <div className="landing-root min-h-screen flex flex-col">
      <LandingNavbar />
      <main className="flex-1 py-16 lg:py-24">
        <div className="mx-auto max-w-[780px] px-5 sm:px-8">
          <h1 className="text-[32px] sm:text-[40px] font-bold text-[#111111]">Terms of Service</h1>
          <p className="mt-3 text-[14px] text-[#595959]">Last updated: 2026</p>
          <div className="mt-8 space-y-6 text-[15px] leading-[1.65] text-[#595959]">
            <section>
              <h2 className="text-[18px] font-semibold text-[#111111]">1. Service Scope</h2>
              <p className="mt-2">
                Easibie provides tools for e-commerce merchants to upload product images, generate
                AI try-on previews, embed storefront widgets, and view session analytics.
              </p>
            </section>
            <section>
              <h2 className="text-[18px] font-semibold text-[#111111]">2. Merchant Content</h2>
              <p className="mt-2">
                You retain ownership of the product photographs and branding assets you upload to
                your Easibie workspace and are responsible for having rights to distribute them.
              </p>
            </section>
            <section>
              <h2 className="text-[18px] font-semibold text-[#111111]">3. Support</h2>
              <p className="mt-2">
                Questions about these terms can be sent to{" "}
                <a href="mailto:support@easibie.app" className="text-[#155EEF] hover:underline">
                  support@easibie.app
                </a>
                .
              </p>
            </section>
          </div>
        </div>
      </main>
      <LandingFooter />
    </div>
  );
}
