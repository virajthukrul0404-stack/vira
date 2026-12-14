import React, { Suspense, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { siteContent } from "@/data/content";
import { LazyInView } from "@/components/common/LazyInView";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

const RingOrbScene = React.lazy(() => import("@/components/three/RingOrbScene"));

export function CTASection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const suppressNextTouchClickRef = useRef(false);

  useEffect(() => {
    const durationScale = reducedMotion ? 1.8 : 1;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".cta-heading-reveal",
        { yPercent: 108, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1.1 * durationScale,
          stagger: 0.12 * durationScale,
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
        ".cta-reveal",
        { opacity: 0, y: 40, filter: "blur(6px)" },
        {
          opacity: 1,
          y: 0,
          filter: "none",
          duration: 0.85 * durationScale,
          stagger: 0.08 * durationScale,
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
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section ref={sectionRef} className="relative py-12 sm:py-24">
      <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center md:gap-8">
        <Link
          to="/contact"
          className="cta-reveal group block focus-visible:outline-none"
        >
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full border border-white/20 bg-zinc-900 shadow-lg transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 sm:h-16 sm:w-16">
              <img
                src={siteContent.profile.avatarImage ?? siteContent.profile.githubAvatarUrl}
                alt={siteContent.profile.fullName}
                width={64}
                height={64}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="overflow-hidden font-display text-4xl sm:text-6xl lg:text-[4.5rem] -mx-[0.08em] -mt-[0.12em] -mb-[0.26em]">
              <h2 className="cta-heading-reveal px-[0.08em] pt-[0.12em] pb-[0.26em] font-bold leading-[1.08] tracking-tight text-[var(--text-primary)]">
                {siteContent.cta.headingTop}
              </h2>
            </div>
          </div>
          <div className="mt-1">
            <div className="overflow-hidden font-display text-4xl sm:text-6xl lg:text-[4.5rem] -mx-[0.08em] -mt-[0.12em] -mb-[0.26em]">
              <p className="cta-heading-reveal px-[0.08em] pt-[0.12em] pb-[0.26em] font-bold leading-[1.1] tracking-tight text-zinc-500 transition-colors duration-300 group-hover:text-zinc-400">
                {siteContent.cta.headingBottom}
              </p>
            </div>
          </div>
        </Link>

        {/* Organic Morphing Blob Ring (snaps to perfect circle on hover / 1.5s touch tap) */}
        <Link
          to="/book-call"
          aria-label="Book a call or contact Viraj"
          onClick={(e) => {
            if (suppressNextTouchClickRef.current) {
              e.preventDefault();
              suppressNextTouchClickRef.current = false;
            }
          }}
          className="cta-reveal relative h-36 w-36 shrink-0 self-center rounded-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 sm:h-44 sm:w-44 md:self-auto"
        >
          <LazyInView
            className="h-full w-full"
            fallback={
              <div className="flex h-full w-full items-center justify-center">
                <div className="h-28 w-28 rounded-full border-4 border-indigo-400/70 shadow-[0_0_30px_rgba(99,102,241,0.5)]" />
              </div>
            }
          >
            <Suspense fallback={null}>
              <RingOrbScene
                onTouchPreview={() => {
                  suppressNextTouchClickRef.current = true;
                  window.setTimeout(() => {
                    suppressNextTouchClickRef.current = false;
                  }, 1500);
                }}
              />
            </Suspense>
          </LazyInView>
        </Link>
      </div>
    </section>
  );
}
