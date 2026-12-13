import { useEffect, useRef } from "react";
import gsap from "gsap";
import { siteContent } from "@/data/content";
import { PageTransition } from "@/components/layout/PageTransition";
import { SelectedWorkSection } from "@/components/home/SelectedWorkSection";
import { GitHubHeatmap } from "@/components/common/GitHubHeatmap";
import { CurtainsSection } from "@/components/home/CurtainsSection";
import { CTASection } from "@/components/common/CTASection";
import { Footer } from "@/components/layout/Footer";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export function WorkPage() {
  const pageRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (reducedMotion) return;

      const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
      tl.fromTo(
        ".work-hero-title",
        { yPercent: 100, opacity: 0.35, color: "#71717a" },
        { yPercent: 0, opacity: 1, color: "var(--text-primary)", duration: 1.15 }
      )
        .fromTo(
          ".work-hero-sub",
          { yPercent: 100, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.85, stagger: 0.1 },
          "-=0.7"
        );
    }, pageRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <PageTransition>
      <div ref={pageRef}>
        {/* Hero */}
        <section className="relative flex min-h-[75svh] flex-col items-center justify-center pt-20 text-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_50%_45%,rgba(255,255,255,0.045),transparent_55%)]"
          />

          <div className="overflow-hidden">
            <h1 className="work-hero-title font-display text-[clamp(3.2rem,13.5vw,11.5rem)] font-black uppercase leading-[0.88] tracking-[-0.04em] text-[var(--text-primary)]">
              {siteContent.workPage.heroTitle}
            </h1>
          </div>

          <div className="mt-6 overflow-hidden">
            <p className="work-hero-sub text-[10px] font-medium uppercase tracking-[0.42em] text-zinc-500 dark:text-zinc-400 sm:text-xs">
              {siteContent.workPage.heroCaps}
            </p>
          </div>
          <div className="mt-1.5 overflow-hidden px-2">
            <p className="work-hero-sub font-serif text-3xl italic text-[var(--text-primary)] sm:text-5xl">
              {siteContent.workPage.heroItalic}
            </p>
          </div>
        </section>

        <SelectedWorkSection showSeeMore={false} />
        <GitHubHeatmap />
        <CurtainsSection />
        <CTASection />
        <Footer />
      </div>
    </PageTransition>
  );
}
