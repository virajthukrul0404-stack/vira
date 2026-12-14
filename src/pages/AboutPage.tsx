import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Award, Briefcase, FileText, MapPin } from "lucide-react";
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

      gsap.fromTo(
        ".cert-card",
        { opacity: 0, y: 30, filter: "blur(6px)" },
        {
          opacity: 1,
          y: 0,
          filter: "none",
          duration: reducedMotion ? 1.5 : 0.75,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,filter",
          scrollTrigger: {
            trigger: ".certifications-grid",
            start: "top 85%",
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
        <section className="relative flex min-h-[64svh] flex-col items-center justify-center pt-20 text-center sm:min-h-[78svh]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_50%_45%,rgba(255,255,255,0.045),transparent_55%)]"
          />

          <div className="overflow-hidden font-display text-[clamp(3.2rem,13.5vw,11.5rem)] -mx-[0.08em] -mt-[0.12em] -mb-[0.24em]">
            <h1 className="about-hero-reveal px-[0.08em] pt-[0.12em] pb-[0.24em] font-black uppercase leading-[1.05] tracking-normal text-[var(--text-primary)]">
              {siteContent.aboutPage.heroTitle}
            </h1>
          </div>

          <div className="mt-6">
            <div className="overflow-hidden text-[10px] sm:text-xs -mx-[0.15em] -mt-[0.15em] -mb-[0.22em]">
              <p className="about-hero-reveal px-[0.15em] pt-[0.15em] pb-[0.22em] font-medium uppercase leading-[1.3] tracking-[0.42em] text-zinc-500 dark:text-zinc-400">
                {siteContent.aboutPage.heroCaps}
              </p>
            </div>
          </div>
          <div className="mt-1.5">
            <div className="overflow-hidden font-serif text-3xl sm:text-5xl -mx-[0.12em] -mt-[0.12em] -mb-[0.24em]">
              <p className="about-hero-reveal px-[0.12em] pt-[0.12em] pb-[0.24em] italic leading-[1.2] text-[var(--text-primary)]">
                {siteContent.aboutPage.heroItalic}
              </p>
            </div>
          </div>

          <div className="mt-8 overflow-hidden p-1.5">
            <a
              href={siteContent.profile.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="about-hero-reveal group inline-flex items-center gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-zinc-900 px-6 py-3 text-xs font-bold uppercase tracking-[0.18em] text-white shadow-[0_4px_0_#3f3f46] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-[var(--border-hover)] hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 active:translate-y-[2px] active:shadow-[0_1px_0_#3f3f46] dark:bg-white dark:text-black dark:shadow-[0_4px_0_#a1a1aa] dark:hover:bg-zinc-100 dark:active:shadow-[0_1px_0_#a1a1aa]"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Resume</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>
        </section>

        {/* The Journey Timeline */}
        <section className="about-journey-section relative py-16 sm:py-24">
          <div className="text-center">
            <div className="overflow-hidden font-mono text-[10px] -mx-[0.15em] -mt-[0.15em] -mb-[0.22em]">
              <p className="about-journey-heading px-[0.15em] pt-[0.15em] pb-[0.22em] uppercase leading-[1.3] tracking-[0.28em] text-zinc-500">
                {siteContent.aboutPage.journeyEyebrow}
              </p>
            </div>
            <div className="mt-2">
              <div className="overflow-hidden text-3xl sm:text-5xl -mx-[0.08em] -mt-[0.12em] -mb-[0.24em]">
                <h2 className="about-journey-heading px-[0.08em] pt-[0.12em] pb-[0.24em] font-bold leading-[1.15] tracking-tight text-[var(--text-primary)]">
                  {siteContent.aboutPage.journeyHeadingRegular}
                </h2>
              </div>
            </div>
            <div className="overflow-hidden font-serif text-3xl sm:text-5xl -mx-[0.12em] -mt-[0.12em] -mb-[0.24em]">
              <p className="about-journey-heading bg-gradient-to-r from-pink-500 via-rose-400 to-orange-400 bg-clip-text px-[0.12em] pt-[0.12em] pb-[0.24em] font-normal italic leading-[1.2] text-transparent">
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
                  {"certificateUrl" in entry && entry.certificateUrl && (
                    <div className="mt-4">
                      <a
                        href={entry.certificateUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/10 px-4 py-1.5 text-xs font-medium text-amber-700 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.03] hover:border-amber-400/60 dark:text-amber-300"
                      >
                        <Award className="h-3.5 w-3.5" />
                        <span>View Certificate</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Certifications (Separate Compact Segments) */}
        <section className="relative py-12 sm:py-16">
          <div className="text-center">
            <div className="overflow-hidden font-mono text-[10px] -mx-[0.15em] -mt-[0.15em] -mb-[0.22em]">
              <p className="px-[0.15em] pt-[0.15em] pb-[0.22em] uppercase leading-[1.3] tracking-[0.28em] text-zinc-500">
                {siteContent.aboutPage.certificationsSection.eyebrow}
              </p>
            </div>
            <div className="mt-2">
              <div className="overflow-hidden text-3xl sm:text-4xl -mx-[0.08em] -mt-[0.12em] -mb-[0.24em]">
                <h2 className="px-[0.08em] pt-[0.12em] pb-[0.24em] font-bold leading-[1.15] tracking-tight text-[var(--text-primary)]">
                  {siteContent.aboutPage.certificationsSection.headingRegular}{" "}
                  <span className="bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 bg-clip-text pr-2 font-serif font-normal italic text-transparent">
                    {siteContent.aboutPage.certificationsSection.headingItalic}
                  </span>
                </h2>
              </div>
            </div>
          </div>

          <div className="certifications-grid mx-auto mt-10 grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-2">
            {siteContent.aboutPage.certifications.map((cert) => (
              <div
                key={cert.id}
                className="cert-card flex flex-col justify-between rounded-[24px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 transition-[border-color,box-shadow] duration-300 hover:border-[var(--border-hover)] hover:shadow-[0_0_24px_rgba(255,255,255,0.04)]"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full border border-amber-500/35 bg-amber-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-700 dark:text-amber-300">
                      {cert.badge}
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                      {cert.period}
                    </span>
                  </div>

                  <h3 className="mt-3 text-lg font-bold leading-snug text-[var(--text-primary)]">
                    {cert.title}
                  </h3>
                  <p className="mt-1 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                    {cert.issuer}
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-[13px]">
                    {cert.details}
                  </p>
                  {"undersigned" in cert && cert.undersigned && (
                    <p className="mt-2.5 font-mono text-[10px] text-zinc-500">
                      {cert.undersigned.startsWith("Certificate ID:")
                        ? cert.undersigned
                        : `Signed by: ${cert.undersigned}`}
                    </p>
                  )}
                </div>

                <div className="mt-5 pt-3 border-t border-[var(--border-subtle)]">
                  <a
                    href={cert.certificateUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/10 px-4 py-1.5 text-xs font-medium text-amber-700 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.03] hover:border-amber-400/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 dark:text-amber-300"
                  >
                    <Award className="h-3.5 w-3.5" />
                    <span>View Certificate</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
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
