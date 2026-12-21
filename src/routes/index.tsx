import { createFileRoute, Navigate } from "@tanstack/react-router";
import { MotionConfig } from "framer-motion";
import { useAuth } from "@/lib/use-auth";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { ProductShowcaseSection } from "@/components/landing/ProductShowcaseSection";
import { FeatureCardsSection } from "@/components/landing/FeatureCardsSection";
import { BenefitsSection } from "@/components/landing/BenefitsSection";
import { PricingSection } from "@/components/landing/PricingSection";
import { FaqSection } from "@/components/landing/FaqSection";
import { ResourcesSection } from "@/components/landing/ResourcesSection";
import { FinalCtaSection } from "@/components/landing/FinalCtaSection";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { AiChatbot } from "@/components/AiChatbot";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Easibie — AI Virtual Try-On for E-Commerce" },
      {
        name: "description",
        content:
          "Bring products to life with AI-powered virtual try-on experiences. Help shoppers visualise what they're buying and make online shopping more interactive.",
      },
      { property: "og:title", content: "Easibie — AI Virtual Try-On for E-Commerce" },
      {
        property: "og:description",
        content:
          "Bring products to life with AI-powered virtual try-on experiences for e-commerce stores.",
      },
    ],
  }),
  component: Landing,
});

function Landing() {
  const { user, loading } = useAuth();
  if (!loading && user) return <Navigate to="/dashboard" replace />;

  return (
    <MotionConfig reducedMotion="user">
      <div className="landing-root min-h-screen flex flex-col">
        <LandingNavbar />
        <main className="flex-1">
          <HeroSection />
          <ProductShowcaseSection />
          <FeatureCardsSection />
          <BenefitsSection />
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
