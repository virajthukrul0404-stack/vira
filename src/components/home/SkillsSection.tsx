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
        ".skill-chip",
        { opacity: 0, y: 18, filter: "blur(4px)" },
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 0.6,
          stagger: 0.035,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".skills-grid",
            start: "top 85%",
            once: true,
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
      <div className="-mt-12 relative z-10">
        <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-zinc-500 dark:text-zinc-400">
          {siteContent.skills.eyebrow}
        </p>
        <h2 className="mt-2 text-4xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl md:text-6xl">
          {siteContent.skills.headingRegular}{" "}
          <span className="bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500 bg-clip-text font-serif font-normal italic text-transparent drop-shadow-[0_0_24px_rgba(236,72,153,0.35)]">
            {siteContent.skills.headingItalic}
          </span>
        </h2>
      </div>

      {/* Three Centered Rows of Skill Chips */}
      <div className="skills-grid mx-auto mt-10 flex max-w-4xl flex-col items-center gap-3">
        {siteContent.skills.rows.map((row, rIdx) => (
          <div key={rIdx} className="flex flex-wrap items-center justify-center gap-2.5">
            {row.map((skill) => (
              <div
                key={skill.name}
                className="skill-chip flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--border-hover)] sm:text-[13px]"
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
