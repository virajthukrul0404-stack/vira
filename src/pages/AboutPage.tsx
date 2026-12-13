import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Briefcase, MapPin } from "lucide-react";
import { siteContent } from "@/data/content";
import { PageTransition } from "@/components/layout/PageTransition";
import { GitHubHeatmap } from "@/components/common/GitHubHeatmap";
import { CurtainsSection } from "@/components/home/CurtainsSection";
import { CTASection } from "@/components/common/CTASection";
import { Footer } from "@/components/layout/Footer";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

export function AboutPage() {
  const pageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".about-hero-reveal",
        { yPercent: 105, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: reducedMotion ? 2.1 : 1.05,
          stagger: 0.1,
          ease: "power4.out",
          clearProps: "transform",
        }
      );

      gsap.fromTo(
        ".about-journey-heading",
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: reducedMotion ? 2.2 : 1.1,
          stagger: 0.12,
          ease: "power4.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: ".about-journey-section",
            start: "top 80%",
            once: true,
            invalidateOnRefresh: true,
          },
        }
      );

      gsap.fromTo(
        ".journey-entry",
        { opacity: 0, y: 40, filter: "blur(8px)" },
        {
          opacity: 1,
          y: 0,
          filter: "none",
          duration: reducedMotion ? 1.7 : 0.85,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,filter",
          scrollTrigger: {
            trigger: ".journey-timeline",
            start: "top 80%",
            once: true,
            invalidateOnRefresh: true,
          },
        }
      );

      const syncJourneyProgress = (progress: number) => {
        const clamped = Math.max(0, Math.min(1, progress));
        if (lineRef.current) {
          lineRef.current.style.transform = `scaleY(${clamped})`;
        }
        if (knobRef.current && trackRef.current) {
          const trackHeight = trackRef.current.clientHeight;
          const knobHalf = knobRef.current.offsetHeight / 2;
          const y = clamped * trackHeight - knobHalf;
          knobRef.current.style.transform = `translate3d(-50%, ${y}px, 0)`;
        }
      };

      ScrollTrigger.create({
        trigger: ".journey-timeline",
        start: "top 60%",
        end: "bottom 60%",
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => syncJourneyProgress(self.progress),
        onRefresh: (self) => syncJourneyProgress(self.progress),
      });
    }, pageRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <PageTransition>
      <div ref={pageRef}>
        {/* Hero */}
        <section className="relative flex min-h-[78svh] flex-col items-center justify-center pt-20 text-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_50%_45%,rgba(255,255,255,0.045),transparent_55%)]"
          />

          <div className="overflow-hidden pt-[0.12em] pb-[0.18em] -mt-[0.12em] -mb-[0.18em]">
            <h1 className="about-hero-reveal font-display text-[clamp(3.2rem,13.5vw,11.5rem)] font-black uppercase leading-[1.05] tracking-[-0.04em] text-[var(--text-primary)]">
              {siteContent.aboutPage.heroTitle}
            </h1>
          </div>

          <div className="mt-6 overflow-hidden pt-[0.12em] pb-[0.18em] -mt-[0.12em] -mb-[0.18em]">
            <p className="about-hero-reveal text-[10px] font-medium uppercase leading-[1.3] tracking-[0.42em] text-zinc-500 dark:text-zinc-400 sm:text-xs">
              {siteContent.aboutPage.heroCaps}
            </p>
          </div>
          <div className="mt-1.5 overflow-hidden px-3 pt-[0.12em] pb-[0.18em] -mt-[0.12em] -mb-[0.18em]">
            <p className="about-hero-reveal font-serif text-3xl italic leading-[1.2] text-[var(--text-primary)] sm:text-5xl">
              {siteContent.aboutPage.heroItalic}
            </p>
          </div>
        </section>

        {/* The Journey Timeline */}
        <section className="about-journey-section relative py-16 sm:py-24">
          <div className="text-center">
            <div className="overflow-hidden pt-[0.12em] pb-[0.18em] -mt-[0.12em] -mb-[0.18em]">
              <p className="about-journey-heading font-mono text-[10px] uppercase leading-[1.3] tracking-[0.28em] text-zinc-500">
                {siteContent.aboutPage.journeyEyebrow}
              </p>
            </div>
            <div className="mt-2 overflow-hidden pt-[0.12em] pb-[0.18em] -mt-[0.12em] -mb-[0.18em]">
              <h2 className="about-journey-heading text-3xl font-bold leading-[1.15] tracking-tight text-[var(--text-primary)] sm:text-5xl">
                {siteContent.aboutPage.journeyHeadingRegular}
              </h2>
            </div>
            <div className="overflow-hidden px-2 pt-[0.12em] pb-[0.18em] -mt-[0.12em] -mb-[0.18em]">
              <p className="about-journey-heading bg-gradient-to-r from-pink-500 via-rose-400 to-orange-400 bg-clip-text font-serif text-3xl font-normal italic leading-[1.2] text-transparent sm:text-5xl">
                {siteContent.aboutPage.journeyHeadingItalic}
              </p>
            </div>
          </div>

          <div className="journey-timeline relative mt-16 space-y-16 sm:mt-20">
            {/* Center Vertical Progress Line (Desktop) */}
            <div
              ref={trackRef}
              className="pointer-events-none absolute bottom-0 left-[38%] top-0 hidden w-[3px] -translate-x-1/2 rounded-full bg-zinc-300/40 dark:bg-white/10 lg:block"
            >
              <div
                ref={lineRef}
                style={{ transformOrigin: "top", transform: "scaleY(0)" }}
                className="h-full w-full rounded-full bg-gradient-to-b from-red-600 via-rose-500 to-orange-400 will-change-transform"
              />
              <div
                ref={knobRef}
                style={{ top: 0, transform: "translate3d(-50%, -18px, 0)" }}
                className="absolute left-1/2 flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border-2 border-white/30 bg-[#0d0d10] shadow-xl will-change-transform"
              >
                <img
                  src={siteContent.profile.avatarImage ?? siteContent.profile.githubAvatarUrl}
                  alt={siteContent.profile.fullName}
                  width={36}
                  height={36}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            {siteContent.aboutPage.timeline.map((entry) => (
              <div
                key={entry.id}
                className="journey-entry grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-12"
              >
                {/* Left Meta Column */}
                <div className="lg:col-span-4 lg:pr-6">
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">
                    {entry.period}
                  </p>
                  <h3 className="mt-2 text-xl font-bold text-[var(--text-primary)]">
                    {entry.organization}
                  </h3>
                  <div className="mt-3 space-y-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-zinc-500" />
                      <span>{entry.location}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Briefcase className="h-3.5 w-3.5 text-zinc-500" />
                      <span>{entry.category}</span>
                    </div>
                  </div>
                </div>

                {/* Spacer for center line */}
                <div className="hidden lg:col-span-1 lg:block" />

                {/* Right Role & Details */}
                <div className="lg:col-span-7">
                  <h4 className="text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
                    {entry.role}
                  </h4>
                  <div className="mt-4 space-y-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {entry.paragraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {entry.tech.map((t) => (
                      <span
                        key={t}
                        className="rounded-lg border border-[var(--border-subtle)] bg-black/[0.03] px-2.5 py-1 font-mono text-[11px] text-zinc-600 dark:bg-[#0d0d10] dark:text-zinc-300"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <GitHubHeatmap />
        <CurtainsSection />
        <CTASection />
        <Footer />
      </div>
    </PageTransition>
  );
}
