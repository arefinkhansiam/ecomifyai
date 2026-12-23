import { createFileRoute, Navigate, useHydrated } from "@tanstack/react-router";
import { useState } from "react";
import { MotionConfig } from "framer-motion";
import { useAuth } from "@/lib/use-auth";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { ProductShowcaseSection } from "@/components/landing/ProductShowcaseSection";
import { FeatureCardsSection } from "@/components/landing/FeatureCardsSection";
import { StorefrontLivePreviewSection } from "@/components/landing/StorefrontLivePreviewSection";
import { BenefitsSection } from "@/components/landing/BenefitsSection";
import { TestimonialCarouselSection } from "@/components/landing/TestimonialCarouselSection";
import { PricingSection } from "@/components/landing/PricingSection";
import { FaqSection } from "@/components/landing/FaqSection";
import { ResourcesSection } from "@/components/landing/ResourcesSection";
import { FinalCtaSection } from "@/components/landing/FinalCtaSection";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { AiChatbot } from "@/components/AiChatbot";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Easibie — AI Clothing Virtual Try-On for E-Commerce" },
      {
        name: "description",
        content:
          "Turn ordinary clothing product pages into AI-powered virtual fitting experiences. Customers upload a photo or use 2D live camera, check Smart Size, and shop with confidence.",
      },
      { property: "og:title", content: "Easibie — AI Clothing Virtual Try-On for E-Commerce" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      {
        property: "og:description",
        content:
          "AI Photo Try-On, 2D Live Camera Try-On, Smart Size, and Mix & Match for online clothing stores.",
      },
    ],
  }),
  component: Landing,
});

function Landing() {
  const { user, loading } = useAuth();
  const [paused, setPaused] = useState(false);
  const hydrated = useHydrated();
  if (!loading && user) return <Navigate to="/dashboard" replace />;

  return (
    <MotionConfig reducedMotion={paused ? "always" : "user"}>
      <div className={`landing-root min-h-screen flex flex-col ${paused ? "demo-paused" : ""}`}>
        <LandingNavbar />
        <main className="flex-1">
          {hydrated && (
            <div className="mx-auto flex max-w-[1200px] justify-end px-5 sm:px-8 pt-2">
              <button
                type="button"
                onClick={() => setPaused(!paused)}
                className="rounded-full border border-border bg-surface px-3 py-1 text-[11px] text-muted-foreground"
              >
                {paused ? "Play animations" : "Pause animations"}
              </button>
            </div>
          )}
          <HeroSection />
          <ProductShowcaseSection />
          <FeatureCardsSection />
          <StorefrontLivePreviewSection />
          <BenefitsSection />
          <TestimonialCarouselSection />
          <PricingSection />
          <FaqSection />
          <ResourcesSection />
          <FinalCtaSection />
        </main>
        <LandingFooter />
        <AiChatbot />
      </div>
    </MotionConfig>
  );
}
