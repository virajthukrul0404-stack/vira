import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Disc3, Sparkles } from "lucide-react";
import { siteContent } from "@/data/content";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

export function CurtainsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (reducedMotion) return;

      gsap.fromTo(
        ".curtain-card",
        { opacity: 0, y: 36, filter: "blur(8px)" },
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 0.85,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".curtains-grid",
            start: "top 82%",
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section ref={sectionRef} className="relative py-16 sm:py-24">
      {/* Header */}
      <div className="text-center">
        <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-zinc-500">
          {siteContent.curtains.eyebrow}
        </p>
        <h2 className="mt-2 text-3xl font-bold leading-tight tracking-tight text-[var(--text-primary)] sm:text-5xl">
          {siteContent.curtains.headingRegular}
          <span className="block bg-gradient-to-r from-pink-500 via-rose-400 to-orange-400 bg-clip-text font-serif font-normal italic text-transparent">
            {siteContent.curtains.headingItalic}
          </span>
        </h2>
      </div>

      {/* 3 Equal Cards */}
      <div className="curtains-grid mt-12 grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Card 1: Clario Spotlight with Glowing Red Arc */}
        <a
          href={siteContent.curtains.spotlightCard.href}
          target="_blank"
          rel="noopener noreferrer"
          className="curtain-card group relative flex min-h-[290px] flex-col justify-between overflow-hidden rounded-[26px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--border-hover)]"
        >
          {/* Glowing Red Arc */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-1/2 h-52 w-[125%] -translate-x-1/2 rounded-[100%] border-[14px] border-red-500/80 opacity-80 blur-md transition-opacity duration-300 group-hover:opacity-100"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-12 left-1/2 h-40 w-full -translate-x-1/2 bg-[radial-gradient(ellipse_at_center,rgba(220,38,38,0.28)_0%,transparent_70%)]"
          />

          <div className="relative z-10">
            <div className="flex items-center gap-2 text-sm font-bold text-red-500">
              <Sparkles className="h-4 w-4" />
              <span>{siteContent.curtains.spotlightCard.brand}</span>
            </div>
            <h3 className="mt-4 text-2xl font-bold leading-tight text-[var(--text-primary)]">
              {siteContent.curtains.spotlightCard.headlineRegular}{" "}
              <span className="block bg-gradient-to-r from-pink-500 to-rose-400 bg-clip-text font-serif font-normal italic text-transparent">
                {siteContent.curtains.spotlightCard.headlineItalic}
              </span>
            </h3>
          </div>

          <div className="relative z-10 flex items-center justify-between pt-8 text-xs">
            <span className="font-mono text-zinc-500">
              {siteContent.curtains.spotlightCard.footerText}
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--text-primary)] transition-transform duration-200 group-hover:translate-x-1">
              {siteContent.curtains.spotlightCard.ctaLabel}
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </a>

        {/* Card 2: Guestbook */}
        <div className="curtain-card group relative flex min-h-[290px] flex-col justify-between overflow-hidden rounded-[26px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--border-hover)]">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-zinc-500">
              {siteContent.curtains.guestbookCard.eyebrow}
            </p>
            <h3 className="mt-3 text-2xl font-bold leading-tight text-[var(--text-primary)] sm:text-3xl">
              {siteContent.curtains.guestbookCard.headingRegular}
              <span className="block bg-gradient-to-r from-pink-500 via-rose-400 to-orange-400 bg-clip-text font-serif font-normal italic text-transparent">
                {siteContent.curtains.guestbookCard.headingItalic}
              </span>
            </h3>
            <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
              {siteContent.curtains.guestbookCard.subtitle}
            </p>
          </div>

          <div className="flex items-center justify-between gap-2 pt-6">
            <div className="flex items-center gap-2.5">
              <div className="flex -space-x-2">
                {["V", "C", "A"].map((letter, idx) => (
                  <span
                    key={idx}
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--bg-card)] bg-zinc-800 font-mono text-[10px] font-semibold text-zinc-300"
                  >
                    {letter}
                  </span>
                ))}
              </div>
              <span className="text-xs text-zinc-500">
                {siteContent.curtains.guestbookCard.caption}
              </span>
            </div>

            <Link
              to={siteContent.curtains.guestbookCard.path}
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-black px-4 py-2 text-xs font-medium text-white shadow-[0_0_24px_rgba(249,115,22,0.28)] transition-all duration-200 hover:scale-[1.03] hover:border-amber-400/70"
            >
              <span>{siteContent.curtains.guestbookCard.buttonLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Card 3: Last Played Music Card with Spinning Vinyl */}
        <div className="curtain-card group relative flex min-h-[290px] flex-col justify-between overflow-hidden rounded-[26px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 pb-0 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--border-hover)]">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-black">
                  <Disc3 className="h-3.5 w-3.5" />
                </span>
                <span>{siteContent.curtains.musicCard.heading}</span>
              </div>
              <span className="rounded-full border border-[var(--border-subtle)] px-2 py-0.5 font-mono text-[9px] text-zinc-500">
                PLACEHOLDER
              </span>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              Currently set to{" "}
              <span className="font-semibold text-[var(--text-primary)]">
                {siteContent.curtains.musicCard.trackTitle}
              </span>{" "}
              by{" "}
              <span className="font-semibold text-[var(--text-primary)]">
                {siteContent.curtains.musicCard.artist}
              </span>{" "}
              ({siteContent.curtains.musicCard.album}).
            </p>
          </div>

          {/* Spinning Vinyl peeking behind album sleeve */}
          <div className="relative mt-6 flex h-32 items-end justify-center">
            {/* Vinyl Disc */}
            <div className="animate-spin-slow absolute bottom-5 h-28 w-28 rounded-full border border-white/15 bg-[radial-gradient(circle,#27272a_0%,#09090b_48%,#18181b_72%,#050507_100%)] shadow-2xl">
              <div className="absolute left-1/2 top-1/2 h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-gradient-to-br from-rose-500 to-amber-500" />
              <div className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#050507]" />
            </div>

            {/* Front Album Sleeve */}
            <div className="relative z-10 flex h-20 w-40 items-center justify-center rounded-t-xl border border-b-0 border-white/15 bg-gradient-to-b from-zinc-900 to-[#070709] px-3 text-center shadow-[0_-10px_25px_rgba(0,0,0,0.8)]">
              <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
                Album Art Slot
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
