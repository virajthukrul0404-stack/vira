import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { siteContent } from "@/data/content";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

export function TestimonialsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".testimonials-heading-reveal",
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: reducedMotion ? 2.2 : 1.1,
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
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section ref={sectionRef} className="relative py-16 sm:py-24">
      <div className="text-center">
        <div className="overflow-hidden text-3xl sm:text-5xl -mx-[0.08em] -mt-[0.12em] -mb-[0.24em]">
          <h2 className="testimonials-heading-reveal px-[0.08em] pt-[0.12em] pb-[0.24em] font-bold leading-[1.15] tracking-tight text-[var(--text-primary)]">
            {siteContent.testimonials.headingRegular}{" "}
            <span className="bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500 bg-clip-text pr-2 font-serif font-normal italic text-transparent">
              {siteContent.testimonials.headingItalic}
            </span>
          </h2>
        </div>
        <div className="mt-3">
          <div className="overflow-hidden font-serif text-3xl sm:text-4xl -mx-[0.12em] -mt-[0.12em] -mb-[0.24em]">
            <p className="testimonials-heading-reveal px-[0.12em] pt-[0.12em] pb-[0.24em] italic leading-[1.2] text-[var(--text-primary)]">
              {siteContent.testimonials.subtitleItalic}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
