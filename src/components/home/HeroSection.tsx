import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { Box, ChevronRight, MapPin, Sparkles } from "lucide-react";
import { siteContent } from "@/data/content";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export function HeroSection() {
  const containerRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const ctx = gsap.context(() => {
      const slow = reducedMotion ? 2 : 1;
      const tl = gsap.timeline({ defaults: { ease: "power4.out" } });

      tl.fromTo(
        ".hero-badge",
        { opacity: 0, y: reducedMotion ? 0 : -14, filter: "blur(6px)" },
        {
          opacity: 1,
          y: 0,
          filter: "none",
          duration: 0.7 * slow,
          clearProps: "transform,filter",
        }
      )
        .fromTo(
          ".hero-char",
          { yPercent: 115, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 1.1 * slow,
            stagger: 0.055 * slow,
            clearProps: "transform",
          },
          `-=${0.4 * slow}`
        )
        .fromTo(
          ".hero-sub-caps",
          { yPercent: 100, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 1.0 * slow, clearProps: "transform" },
          `-=${0.65 * slow}`
        )
        .fromTo(
          ".hero-sub-italic",
          { yPercent: 105, opacity: 0, filter: "blur(4px)" },
          {
            yPercent: 0,
            opacity: 1,
            filter: "none",
            duration: 1.05 * slow,
            clearProps: "transform,filter",
          },
          `-=${0.68 * slow}`
        )
        .fromTo(
          ".hero-corner",
          { opacity: 0, y: reducedMotion ? 0 : 14 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75 * slow,
            stagger: 0.1 * slow,
            clearProps: "transform",
          },
          `-=${0.6 * slow}`
        );
    }, containerRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const letters = siteContent.hero.headline.split("");

  return (
    <section
      ref={containerRef}
      className="relative flex min-h-[92svh] flex-col items-center justify-center overflow-hidden pt-20 pb-20 sm:min-h-[100svh] sm:pb-24"
    >
      {/* Subtle atmospheric center vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_50%_45%,rgba(0,0,0,0.03),transparent_60%)] dark:bg-[radial-gradient(circle_at_50%_45%,rgba(255,255,255,0.045),transparent_58%)]"
      />

      {/* Top Gradient-Border Pill Badge */}
      <Link
        to={siteContent.hero.badge.href}
        className="hero-badge hero-fade group mb-8 inline-block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 sm:mb-10"
      >
        <span className="animated-gradient-border block shadow-[0_0_24px_rgba(236,72,153,0.12)]">
          <span className="flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-medium text-zinc-800 dark:bg-[#09090b] dark:text-zinc-200">
            <span>{siteContent.hero.badge.label}</span>
            <Sparkles className="h-3 w-3 text-rose-500" />
            <ChevronRight className="h-3.5 w-3.5 text-zinc-400 transition-transform duration-200 group-hover:translate-x-0.5" />
          </span>
        </span>
      </Link>

      {/* Giant Name Headline */}
      <h1
        aria-label={siteContent.hero.headline}
        className="select-none text-center font-display text-[clamp(4.6rem,18vw,16.5rem)] font-black uppercase leading-[1.05] tracking-normal text-[var(--text-primary)]"
      >
        {letters.map((char, index) => (
          <span
            key={`${char}-${index}`}
            className="inline-block overflow-hidden -mx-[0.04em] -mt-[0.12em] -mb-[0.22em]"
          >
            <span className="hero-char hero-fade inline-block px-[0.04em] pt-[0.12em] pb-[0.22em] will-change-transform">
              {char}
            </span>
          </span>
        ))}
      </h1>

      {/* Wide-Spaced Grey Caps + Italic Serif Tagline */}
      <div className="mt-6 flex flex-col items-center text-center sm:mt-8">
        <div className="overflow-hidden text-[10px] sm:text-xs -mx-[0.15em] -mt-[0.15em] -mb-[0.22em]">
          <p className="hero-sub-caps hero-fade px-[0.15em] pt-[0.15em] pb-[0.22em] font-medium uppercase leading-[1.3] tracking-[0.38em] text-zinc-500 dark:text-zinc-400 sm:tracking-[0.44em]">
            {siteContent.hero.subtitleCaps}
          </p>
        </div>
        <div className="mt-1.5">
          <div className="overflow-hidden font-serif text-3xl sm:text-5xl md:text-[3.5rem] -mx-[0.12em] -mt-[0.12em] -mb-[0.24em]">
            <p className="hero-sub-italic hero-fade px-[0.12em] pt-[0.12em] pb-[0.24em] italic leading-[1.2] tracking-tight text-[var(--text-primary)]">
              {siteContent.hero.subtitleItalic}
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Corner Anchors */}
      <div className="pointer-events-none absolute inset-x-0 bottom-8 flex items-end justify-between px-1 sm:bottom-10 sm:px-2">
        <div className="hero-corner hero-fade flex flex-col items-start gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500">
            <MapPin className="h-3.5 w-3.5" />
          </div>
          <div className="text-[10px] font-semibold uppercase leading-[1.35] tracking-[0.16em] sm:text-[11px]">
            <div className="text-[var(--text-primary)]">
              {siteContent.hero.bottomLeft.line1}
            </div>
            <div className="text-zinc-500">{siteContent.hero.bottomLeft.line2}</div>
          </div>
        </div>

        <div className="hero-corner hero-fade flex flex-col items-end gap-2 text-right">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-400">
            <Box className="h-3.5 w-3.5" />
          </div>
          <div className="text-[10px] font-semibold uppercase leading-[1.35] tracking-[0.16em] sm:text-[11px]">
            <div className="text-[var(--text-primary)]">
              {siteContent.hero.bottomRight.line1}
            </div>
            <div className="text-zinc-500">{siteContent.hero.bottomRight.line2}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
