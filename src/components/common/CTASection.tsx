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

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (reducedMotion) return;
      gsap.fromTo(
        ".cta-reveal",
        { opacity: 0, y: 28, filter: "blur(6px)" },
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 0.85,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 85%",
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section ref={sectionRef} className="relative py-16 sm:py-24">
      <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
        <Link
          to="/contact"
          className="cta-reveal group block focus-visible:outline-none"
        >
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full border border-white/20 bg-zinc-900 shadow-lg transition-transform duration-300 group-hover:scale-105 sm:h-16 sm:w-16">
              <img
                src={siteContent.profile.avatarImage ?? siteContent.profile.githubAvatarUrl}
                alt={siteContent.profile.fullName}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
            <h2 className="font-display text-4xl font-bold leading-none tracking-tight text-[var(--text-primary)] sm:text-6xl lg:text-[4.5rem]">
              {siteContent.cta.headingTop}
            </h2>
          </div>
          <p className="mt-1 font-display text-4xl font-bold leading-[1.02] tracking-tight text-zinc-500 transition-colors duration-300 group-hover:text-zinc-400 sm:text-6xl lg:text-[4.5rem]">
            {siteContent.cta.headingBottom}
          </p>
        </Link>

        {/* Three.js Glowing Wobbling Blue-Purple Ring Orb */}
        <Link
          to="/book-call"
          aria-label="Book a call or contact Viraj"
          className="cta-reveal relative h-36 w-36 shrink-0 self-end transition-transform duration-300 hover:scale-105 sm:h-44 sm:w-44 md:self-auto"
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
              <RingOrbScene />
            </Suspense>
          </LazyInView>
        </Link>
      </div>
    </section>
  );
}
