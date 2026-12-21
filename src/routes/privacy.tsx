import { createFileRoute } from "@tanstack/react-router";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { LandingFooter } from "@/components/landing/LandingFooter";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — Easibie" },
      { name: "description", content: "Privacy Policy for Easibie AI Virtual Try-On." },
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <div className="landing-root min-h-screen flex flex-col">
      <LandingNavbar />
      <main className="flex-1 py-16 lg:py-24">
        <div className="mx-auto max-w-[780px] px-5 sm:px-8">
          <h1 className="text-[32px] sm:text-[40px] font-bold text-[#111111]">Privacy Policy</h1>
          <p className="mt-3 text-[14px] text-[#595959]">Last updated: 2026</p>
          <div className="mt-8 space-y-6 text-[15px] leading-[1.65] text-[#595959]">
            <section>
              <h2 className="text-[18px] font-semibold text-[#111111]">1. Information We Collect</h2>
              <p className="mt-2">
                For merchants, Easibie stores account details, store profile settings, uploaded
                product imagery, and embed configuration in Supabase. For shoppers using the
                embedded Try-On viewer, Easibie logs anonymous session telemetry (device type, OS,
                interaction state, and dwell time) without requiring shopper accounts.
              </p>
            </section>
            <section>
              <h2 className="text-[18px] font-semibold text-[#111111]">2. Photo Processing</h2>
              <p className="mt-2">
                Shopper photographs submitted for AI compositing are transmitted solely to generate
                the requested try-on preview image.
              </p>
            </section>
            <section>
              <h2 className="text-[18px] font-semibold text-[#111111]">3. Contact</h2>
              <p className="mt-2">
                For privacy or data deletion requests, contact{" "}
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
