import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useAuth } from "@/lib/use-auth";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { IntegrationStripSection } from "@/components/landing/IntegrationStripSection";
import { DashboardShowcaseSection } from "@/components/landing/DashboardShowcaseSection";
import { FeatureCardsSection } from "@/components/landing/FeatureCardsSection";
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
      { title: "Easibie — AI Clothing Virtual Try-On & Sizing for E-Commerce" },
      {
        name: "description",
        content:
          "Give shoppers a more confident way to discover their perfect look with AI-powered virtual try-on and intelligent sizing tools.",
      },
      { property: "og:title", content: "Easibie — AI Clothing Virtual Try-On for E-Commerce" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      {
        property: "og:description",
        content:
          "AI Photo Try-On, Smart Size, Size Guard, and E-commerce Utility Tools for online stores.",
      },
    ],
  }),
  component: Landing,
});

function Landing() {
  const { user, loading } = useAuth();
  if (!loading && user) return <Navigate to="/dashboard" replace />;

  return (
    <div className="landing-root min-h-screen flex flex-col bg-white text-[#09090B]">
      <LandingNavbar />
      <main className="flex-1">
        <HeroSection />
        <IntegrationStripSection />
        <DashboardShowcaseSection />
        <FeatureCardsSection />
        <TestimonialCarouselSection />
        <PricingSection />
        <FaqSection />
        <ResourcesSection />
        <FinalCtaSection />
      </main>
      <LandingFooter />
      <AiChatbot />
    </div>
  );
}
