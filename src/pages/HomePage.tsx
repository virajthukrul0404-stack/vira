import { PageTransition } from "@/components/layout/PageTransition";
import { HeroSection } from "@/components/home/HeroSection";
import { BentoGridSection } from "@/components/home/BentoGridSection";
import { SelectedWorkSection } from "@/components/home/SelectedWorkSection";
import { SkillsSection } from "@/components/home/SkillsSection";
import { CrossingRibbons } from "@/components/home/CrossingRibbons";
import { QuickGlanceSection } from "@/components/home/QuickGlanceSection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { CurtainsSection } from "@/components/home/CurtainsSection";
import { CTASection } from "@/components/common/CTASection";
import { Footer } from "@/components/layout/Footer";

export function HomePage() {
  return (
    <PageTransition>
      <HeroSection />
      <BentoGridSection />
      <SelectedWorkSection />
      <SkillsSection />
      <CrossingRibbons />
      <QuickGlanceSection />
      <TestimonialsSection />
      <CurtainsSection />
      <CTASection />
      <Footer />
    </PageTransition>
  );
}
