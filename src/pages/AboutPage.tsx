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
  const lineRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!reducedMotion) {
        gsap.fromTo(
          ".about-hero-reveal",
          { yPercent: 105, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 1.05,
            stagger: 0.1,
            ease: "power4.out",
          }
        );

        if (lineRef.current && knobRef.current) {
          gsap.to(lineRef.current, {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: ".journey-timeline",
              start: "top 45%",
              end: "bottom 75%",
              scrub: true,
            },
          });

          gsap.to(knobRef.current, {
            top: "100%",
            ease: "none",
            scrollTrigger: {
              trigger: ".journey-timeline",
              start: "top 45%",
              end: "bottom 75%",
              scrub: true,
            },
          });
        }
      }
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

          <div className="overflow-hidden">
            <h1 className="about-hero-reveal font-display text-[clamp(3.2rem,13.5vw,11.5rem)] font-black uppercase leading-[0.88] tracking-[-0.04em] text-[var(--text-primary)]">
              {siteContent.aboutPage.heroTitle}
            </h1>
          </div>

          <div className="mt-6 overflow-hidden">
            <p className="about-hero-reveal text-[10px] font-medium uppercase tracking-[0.42em] text-zinc-500 dark:text-zinc-400 sm:text-xs">
              {siteContent.aboutPage.heroCaps}
            </p>
          </div>
          <div className="mt-1.5 overflow-hidden px-2">
            <p className="about-hero-reveal font-serif text-3xl italic text-[var(--text-primary)] sm:text-5xl">
              {siteContent.aboutPage.heroItalic}
            </p>
          </div>
        </section>

        {/* The Journey Timeline */}
        <section className="relative py-16 sm:py-24">
          <div className="text-center">
            <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-zinc-500">
              {siteContent.aboutPage.journeyEyebrow}
            </p>
            <h2 className="mt-2 text-3xl font-bold leading-tight tracking-tight text-[var(--text-primary)] sm:text-5xl">
              {siteContent.aboutPage.journeyHeadingRegular}
              <span className="block bg-gradient-to-r from-pink-500 via-rose-400 to-orange-400 bg-clip-text font-serif font-normal italic text-transparent">
                {siteContent.aboutPage.journeyHeadingItalic}
              </span>
            </h2>
          </div>

          <div className="journey-timeline relative mt-16 space-y-16 sm:mt-20">
            {/* Center Vertical Progress Line (Desktop) */}
            <div className="pointer-events-none absolute bottom-0 left-[38%] top-0 hidden w-[3px] -translate-x-1/2 rounded-full bg-zinc-300/40 dark:bg-white/10 lg:block">
              <div
                ref={lineRef}
                style={{ transformOrigin: "top", transform: "scaleY(0.05)" }}
                className="h-full w-full rounded-full bg-gradient-to-b from-red-600 via-rose-500 to-orange-400"
              />
              <div
                ref={knobRef}
                style={{ top: "0%" }}
                className="absolute left-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center overflow-hidden rounded-full border-2 border-white/30 bg-[#0d0d10] shadow-xl"
              >
                <img
                  src={siteContent.profile.avatarImage ?? siteContent.profile.githubAvatarUrl}
                  alt={siteContent.profile.fullName}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            {siteContent.aboutPage.timeline.map((entry) => (
              <div
                key={entry.id}
                className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-12"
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
