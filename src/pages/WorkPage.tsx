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
      const slow = reducedMotion ? 2 : 1;
      const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
      tl.fromTo(
        ".work-hero-title",
        { yPercent: 100, opacity: 0.35, color: "#71717a" },
        {
          yPercent: 0,
          opacity: 1,
          color: "var(--text-primary)",
          duration: 1.15 * slow,
          clearProps: "transform",
        }
      ).fromTo(
        ".work-hero-sub",
        { yPercent: 100, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.85 * slow,
          stagger: 0.1 * slow,
          clearProps: "transform",
        },
        `-=${0.7 * slow}`
      );
    }, pageRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <PageTransition>
      <div ref={pageRef}>
        {/* Hero */}
        <section className="relative flex min-h-[60svh] flex-col items-center justify-center pt-20 text-center sm:min-h-[75svh]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_50%_45%,rgba(255,255,255,0.045),transparent_55%)]"
          />

          <div className="overflow-hidden font-display text-[clamp(3.2rem,13.5vw,11.5rem)] -mx-[0.08em] -mt-[0.12em] -mb-[0.24em]">
            <h1 className="work-hero-title px-[0.08em] pt-[0.12em] pb-[0.24em] font-black uppercase leading-[1.05] tracking-normal text-[var(--text-primary)]">
              {siteContent.workPage.heroTitle}
            </h1>
          </div>

          <div className="mt-6">
            <div className="overflow-hidden text-[10px] sm:text-xs -mx-[0.15em] -mt-[0.15em] -mb-[0.22em]">
              <p className="work-hero-sub px-[0.15em] pt-[0.15em] pb-[0.22em] font-medium uppercase leading-[1.3] tracking-[0.42em] text-zinc-500 dark:text-zinc-400">
                {siteContent.workPage.heroCaps}
              </p>
            </div>
          </div>
          <div className="mt-1.5">
            <div className="overflow-hidden font-serif text-3xl sm:text-5xl -mx-[0.12em] -mt-[0.12em] -mb-[0.24em]">
              <p className="work-hero-sub px-[0.12em] pt-[0.12em] pb-[0.24em] italic leading-[1.2] text-[var(--text-primary)]">
                {siteContent.workPage.heroItalic}
              </p>
            </div>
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
