import { useEffect, useRef } from "react";
import type Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { siteContent } from "@/data/content";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

// Flip between -1 and 1 to invert scroll rotation direction:
// -1: scroll UP -> clockwise (+deg), scroll DOWN -> counter-clockwise (-deg)
const SCROLL_ROTATION_DIRECTION = -1;
const SCROLL_SPEED_DEG_PER_PX = 0.25;
const IDLE_DRIFT_DEG_PER_FRAME = 0.02;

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

  // Scroll-driven 2D flower rotation with Lenis delta, inertia lerp, and subtle idle drift
  useEffect(() => {
    const flowerEl = flowerImgRef.current;
    const wrapEl = flowerWrapRef.current;
    if (!flowerEl || !wrapEl) return;

    const speedFactor = reducedMotion
      ? SCROLL_SPEED_DEG_PER_PX * 0.25
      : SCROLL_SPEED_DEG_PER_PX;
    const idleDrift = reducedMotion
      ? IDLE_DRIFT_DEG_PER_FRAME * 0.25
      : IDLE_DRIFT_DEG_PER_FRAME;
    const lerpFactor = reducedMotion ? 0.05 : 0.09;

    let targetAngle = 0;
    let currentAngle = 0;
    let prevScroll: number | null = null;
    let isVisible = true;
    let rafId: number | null = null;
    let attachedLenis: Lenis | null = null;

    const applyScrollDelta = (scrollPos: number) => {
      if (prevScroll === null) {
        prevScroll = scrollPos;
        return;
      }
      const delta = scrollPos - prevScroll;
      prevScroll = scrollPos;
      if (delta !== 0) {
        targetAngle += delta * speedFactor * SCROLL_ROTATION_DIRECTION;
      }
    };

    const onLenisScroll = (instance: Lenis) => {
      applyScrollDelta(instance.scroll);
    };

    const onNativeScroll = () => {
      if (attachedLenis) return;
      applyScrollDelta(window.scrollY);
    };

    const attachLenis = (instance: Lenis | undefined) => {
      if (!instance || attachedLenis === instance) return;
      if (attachedLenis) {
        attachedLenis.off("scroll", onLenisScroll);
      }
      attachedLenis = instance;
      prevScroll = instance.scroll;
      instance.on("scroll", onLenisScroll);
    };

    const onLenisReady = (e: Event) => {
      const custom = e as CustomEvent<Lenis>;
      attachLenis(custom.detail);
    };

    const winWithLenis = window as Window & { __lenis?: Lenis };
    attachLenis(winWithLenis.__lenis);
    window.addEventListener("lenis-ready", onLenisReady);
    window.addEventListener("scroll", onNativeScroll, { passive: true });

    const tick = () => {
      if (!isVisible) {
        rafId = null;
        return;
      }
      targetAngle += idleDrift;
      currentAngle += (targetAngle - currentAngle) * lerpFactor;
      flowerEl.style.transform = `rotate(${currentAngle.toFixed(3)}deg)`;
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId === null && isVisible) {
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
      window.removeEventListener("lenis-ready", onLenisReady);
      window.removeEventListener("scroll", onNativeScroll);
      if (attachedLenis) {
        attachedLenis.off("scroll", onLenisScroll);
      }
    };
  }, [reducedMotion]);

  return (
    <section ref={sectionRef} className="relative py-20 text-center sm:py-28">
      {/* 2D Scroll-Rotating Flower above MY SKILLSET */}
      <div
        ref={flowerWrapRef}
        className="relative mx-auto flex h-64 w-64 items-center justify-center sm:h-80 sm:w-80"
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
          width={549}
          height={549}
          loading="lazy"
          draggable={false}
          className="relative z-10 h-[88%] w-[88%] select-none object-contain drop-shadow-[0_0_24px_rgba(168,85,247,0.28)] will-change-transform"
        />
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
