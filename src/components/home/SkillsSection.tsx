import React, { Suspense, useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { siteContent } from "@/data/content";
import { LazyInView } from "@/components/common/LazyInView";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

const MorphBlobScene = React.lazy(() => import("@/components/three/MorphBlobScene"));

const dotColorMap: Record<string, string> = {
  programming: "#f59e0b",
  frontend: "#38bdf8",
  backend: "#22c55e",
  tools: "#a855f7",
};

export function SkillsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (reducedMotion) return;

      gsap.fromTo(
        ".skills-heading-reveal",
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1.1,
          stagger: 0.12,
          ease: "power4.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: ".skills-heading-wrap",
            start: "top 80%",
            once: true,
            invalidateOnRefresh: true,
          },
        }
      );

      gsap.fromTo(
        ".skill-chip",
        { opacity: 0, y: 40, filter: "blur(6px)" },
        {
          opacity: 1,
          y: 0,
          filter: "none",
          duration: 0.75,
          stagger: 0.04,
          ease: "power3.out",
          clearProps: "transform,filter",
          scrollTrigger: {
            trigger: ".skills-grid",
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
    <section ref={sectionRef} className="relative py-20 text-center sm:py-28">
      {/* Three.js Dark Chrome Morphing Blob */}
      <div className="relative mx-auto h-64 w-64 sm:h-80 sm:w-80">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-6 rounded-full bg-[radial-gradient(circle,rgba(168,85,247,0.18)_0%,rgba(236,72,153,0.08)_45%,transparent_72%)] blur-xl"
        />
        <LazyInView
          className="h-full w-full"
          fallback={
            <div className="flex h-full w-full items-center justify-center">
              <div className="h-44 w-44 rounded-full bg-gradient-to-br from-zinc-800 to-zinc-950 opacity-70" />
            </div>
          }
        >
          <Suspense fallback={null}>
            <MorphBlobScene />
          </Suspense>
        </LazyInView>
      </div>

      {/* Overlapping Header */}
      <div className="skills-heading-wrap -mt-12 relative z-10">
        <div className="overflow-hidden pt-[0.12em] pb-[0.18em] -mt-[0.12em] -mb-[0.18em]">
          <p className="skills-heading-reveal font-mono text-[10px] uppercase leading-[1.3] tracking-[0.3em] text-zinc-500 dark:text-zinc-400">
            {siteContent.skills.eyebrow}
          </p>
        </div>
        <div className="mt-2 overflow-hidden px-2 pt-[0.12em] pb-[0.18em] -mt-[0.12em] -mb-[0.18em]">
          <h2 className="skills-heading-reveal text-4xl font-bold leading-[1.15] tracking-tight text-[var(--text-primary)] sm:text-5xl md:text-6xl">
            {siteContent.skills.headingRegular}{" "}
            <span className="bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500 bg-clip-text pr-1.5 font-serif font-normal italic text-transparent drop-shadow-[0_0_24px_rgba(236,72,153,0.35)]">
              {siteContent.skills.headingItalic}
            </span>
          </h2>
        </div>
      </div>

      {/* Three Centered Rows of Skill Chips */}
      <div className="skills-grid mx-auto mt-10 flex max-w-4xl flex-col items-center gap-3">
        {siteContent.skills.rows.map((row, rIdx) => (
          <div key={rIdx} className="flex flex-wrap items-center justify-center gap-2.5">
            {row.map((skill) => (
              <div
                key={skill.name}
                className="skill-chip flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] shadow-sm transition-[transform,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:scale-[1.04] hover:border-[var(--border-hover)] hover:shadow-[0_0_18px_rgba(255,255,255,0.06)] sm:text-[13px]"
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: dotColorMap[skill.category] }}
                />
                <span>{skill.name}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
