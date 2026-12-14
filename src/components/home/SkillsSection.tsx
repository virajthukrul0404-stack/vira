import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { siteContent } from "@/data/content";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

const ROTATION_DEG_PER_SEC = 24;

const dotColorMap: Record<string, string> = {
  programming: "#f59e0b",
  frontend: "#38bdf8",
  backend: "#22c55e",
  tools: "#a855f7",
};

export function SkillsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const flowerWrapRef = useRef<HTMLDivElement>(null);
  const flowerImgRef = useRef<HTMLImageElement>(null);
  const isHoveredRef = useRef(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const durationScale = reducedMotion ? 1.8 : 1;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".skills-heading-reveal",
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1.1 * durationScale,
          stagger: 0.12 * durationScale,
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
          duration: 0.75 * durationScale,
          stagger: 0.04 * durationScale,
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

  // Continuous 2D flower rotation; pauses smoothly when hovered and off-screen
  useEffect(() => {
    const flowerEl = flowerImgRef.current;
    const wrapEl = flowerWrapRef.current;
    if (!flowerEl || !wrapEl) return;

    const baseDegPerSec = reducedMotion
      ? ROTATION_DEG_PER_SEC * 0.25
      : ROTATION_DEG_PER_SEC;

    let angle = 0;
    let speedFactor = 1;
    let isVisible = true;
    let rafId: number | null = null;
    let lastTs = performance.now();

    const tick = (now: number) => {
      if (!isVisible) {
        rafId = null;
        return;
      }
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;

      const targetFactor = isHoveredRef.current ? 0 : 1;
      speedFactor += (targetFactor - speedFactor) * Math.min(1, dt * 14);
      if (isHoveredRef.current && speedFactor < 0.002) {
        speedFactor = 0;
      }

      angle = (angle + baseDegPerSec * speedFactor * dt) % 360;
      flowerEl.style.transform = `rotate(${angle.toFixed(3)}deg)`;
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId === null && isVisible) {
        lastTs = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? false;
        isVisible = visible;
        if (visible) {
          startLoop();
        } else if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { rootMargin: "120px" }
    );
    io.observe(wrapEl);
    startLoop();

    return () => {
      io.disconnect();
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  return (
    <section ref={sectionRef} className="relative py-20 text-center sm:py-28">
      {/* Continuously Rotating 2D Flower above MY SKILLSET (pauses on mouse hover) */}
      <div
        ref={flowerWrapRef}
        onMouseEnter={() => {
          isHoveredRef.current = true;
        }}
        onMouseLeave={() => {
          isHoveredRef.current = false;
        }}
        className="relative -mt-6 mx-auto flex h-64 w-64 items-center justify-center sm:h-80 sm:w-80"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 rounded-full bg-[radial-gradient(circle,rgba(168,85,247,0.24)_0%,rgba(236,72,153,0.12)_48%,transparent_72%)] blur-2xl"
        />
        <img
          ref={flowerImgRef}
          src="/assets/flower.png"
          alt=""
          aria-hidden="true"
          width={852}
          height={852}
          loading="lazy"
          draggable={false}
          className="relative z-10 h-full w-full select-none object-contain drop-shadow-[0_0_24px_rgba(168,85,247,0.28)] will-change-transform"
        />
      </div>

      {/* Header below flower */}
      <div className="skills-heading-wrap mt-2 relative z-10">
        <div className="overflow-hidden font-mono text-[10px] -mx-[0.15em] -mt-[0.15em] -mb-[0.22em]">
          <p className="skills-heading-reveal px-[0.15em] pt-[0.15em] pb-[0.22em] uppercase leading-[1.3] tracking-[0.3em] text-zinc-500 dark:text-zinc-400">
            {siteContent.skills.eyebrow}
          </p>
        </div>
        <div className="mt-2">
          <div className="overflow-hidden text-4xl sm:text-5xl md:text-6xl -mx-[0.08em] -mt-[0.12em] -mb-[0.24em]">
            <h2 className="skills-heading-reveal px-[0.08em] pt-[0.12em] pb-[0.24em] font-bold leading-[1.15] tracking-tight text-[var(--text-primary)]">
              {siteContent.skills.headingRegular}{" "}
              <span className="bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500 bg-clip-text pr-2 font-serif font-normal italic text-transparent drop-shadow-[0_0_24px_rgba(236,72,153,0.35)]">
                {siteContent.skills.headingItalic}
              </span>
            </h2>
          </div>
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
