import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Camera } from "lucide-react";
import { siteContent } from "@/data/content";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

export function QuickGlanceSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (reducedMotion) return;

      gsap.fromTo(
        ".glance-heading-reveal",
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1.1,
          stagger: 0.12,
          ease: "power4.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
            once: true,
            invalidateOnRefresh: true,
          },
        }
      );

      gsap.fromTo(
        ".glance-reveal",
        { opacity: 0, y: 40, filter: "blur(8px)" },
        {
          opacity: 1,
          y: 0,
          filter: "none",
          duration: 0.85,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,filter",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
            once: true,
            invalidateOnRefresh: true,
          },
        }
      );

      gsap.fromTo(
        ".glance-fan-left",
        { x: 40, rotate: 0, scale: 0.9, opacity: 0 },
        {
          x: 0,
          rotate: -10,
          scale: 1,
          opacity: 1,
          duration: 1.0,
          ease: "power4.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: ".glance-fan-wrap",
            start: "top 80%",
            once: true,
            invalidateOnRefresh: true,
          },
        }
      );

      gsap.fromTo(
        ".glance-fan-right",
        { x: -40, rotate: 0, scale: 0.9, opacity: 0 },
        {
          x: 0,
          rotate: 10,
          scale: 1,
          opacity: 1,
          duration: 1.0,
          ease: "power4.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: ".glance-fan-wrap",
            start: "top 80%",
            once: true,
            invalidateOnRefresh: true,
          },
        }
      );

      gsap.fromTo(
        ".glance-fan-center",
        { y: 24, scale: 0.94, opacity: 0 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.95,
          ease: "power4.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: ".glance-fan-wrap",
            start: "top 80%",
            once: true,
            invalidateOnRefresh: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section ref={sectionRef} className="relative py-16 sm:py-24">
      <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
        {/* Left Copy */}
        <div className="lg:col-span-6">
          <div className="overflow-hidden pt-[0.12em] pb-[0.18em] -mt-[0.12em] -mb-[0.18em]">
            <p className="glance-heading-reveal font-mono text-[10px] uppercase leading-[1.3] tracking-[0.28em] text-zinc-500">
              {siteContent.quickGlance.eyebrow}
            </p>
          </div>
          <div className="mt-3 overflow-hidden px-1 pt-[0.12em] pb-[0.18em] -mt-[0.12em] -mb-[0.18em]">
            <h2 className="glance-heading-reveal text-3xl font-bold leading-[1.15] tracking-tight text-[var(--text-primary)] sm:text-5xl">
              {siteContent.quickGlance.headingRegular}{" "}
              <span className="bg-gradient-to-r from-pink-500 via-rose-400 to-orange-400 bg-clip-text pr-1 font-serif font-normal italic text-transparent drop-shadow-[0_0_22px_rgba(244,63,94,0.32)]">
                {siteContent.quickGlance.headingItalic}
              </span>
            </h2>
          </div>

          <div className="mt-6 space-y-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-[15px]">
            {siteContent.quickGlance.paragraphs.map((p, idx) => (
              <p key={idx} className="glance-reveal">
                {p}
              </p>
            ))}
          </div>
        </div>

        {/* Right Fan of 3 Tilted Portrait Cards */}
        <div className="glance-fan-wrap group relative flex h-[340px] items-center justify-center overflow-x-clip sm:h-[400px] lg:col-span-6">
          {/* Left tilted photo */}
          <div className="glance-fan-left absolute h-64 w-48 -translate-x-14 -rotate-[10deg] overflow-hidden rounded-[24px] border border-white/15 bg-gradient-to-b from-zinc-800 to-zinc-950 shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-x-20 group-hover:-rotate-[13deg] sm:h-76 sm:w-56">
            {siteContent.quickGlance.photos[0].src ? (
              <img
                src={siteContent.quickGlance.photos[0].src}
                alt={siteContent.quickGlance.photos[0].alt}
                width={224}
                height={304}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center p-4 text-center">
                <Camera className="h-6 w-6 text-zinc-500" />
                <span className="mt-2 font-mono text-[10px] uppercase tracking-widest text-zinc-500">
                  Photo 1 Placeholder
                </span>
              </div>
            )}
          </div>

          {/* Right tilted photo */}
          <div className="glance-fan-right absolute h-64 w-48 translate-x-14 rotate-[10deg] overflow-hidden rounded-[24px] border border-white/15 bg-gradient-to-b from-zinc-800 to-zinc-950 shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-20 group-hover:rotate-[13deg] sm:h-76 sm:w-56">
            {siteContent.quickGlance.photos[2].src ? (
              <img
                src={siteContent.quickGlance.photos[2].src}
                alt={siteContent.quickGlance.photos[2].alt}
                width={224}
                height={304}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center p-4 text-center">
                <Camera className="h-6 w-6 text-zinc-500" />
                <span className="mt-2 font-mono text-[10px] uppercase tracking-widest text-zinc-500">
                  Photo 3 Placeholder
                </span>
              </div>
            )}
          </div>

          {/* Center featured portrait */}
          <div className="glance-fan-center relative z-10 h-72 w-52 overflow-hidden rounded-[26px] border border-white/20 bg-gradient-to-b from-[#1a1a22] to-[#08080a] shadow-[0_24px_60px_rgba(0,0,0,0.85)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-2 group-hover:scale-[1.03] sm:h-84 sm:w-64">
            {siteContent.quickGlance.photos[1].src ? (
              <img
                src={siteContent.quickGlance.photos[1].src}
                alt={siteContent.quickGlance.photos[1].alt}
                width={256}
                height={336}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-between p-5 text-center">
                <span className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.2em] text-zinc-400">
                  MISSING PHOTO
                </span>
                <div className="flex flex-col items-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full border border-white/15 bg-white/[0.04]">
                    <Camera className="h-6 w-6 text-zinc-400" />
                  </div>
                  <p className="mt-3 text-xs font-medium text-zinc-300">
                    Viraj Thukrul Portrait
                  </p>
                  <p className="mt-1 font-mono text-[10px] text-zinc-500">
                    See MISSING.md to supply 3 photos
                  </p>
                </div>
                <span className="font-mono text-[9px] text-zinc-600">MUMBAI, IN</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
