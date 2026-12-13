import { PageTransition } from "@/components/layout/PageTransition";
import { HeroSection } from "@/components/home/HeroSection";
import { BentoGridSection } from "@/components/home/BentoGridSection";

export function HomePage() {
  return (
    <PageTransition>
      <HeroSection />
      <BentoGridSection />
    </PageTransition>
  );
}
