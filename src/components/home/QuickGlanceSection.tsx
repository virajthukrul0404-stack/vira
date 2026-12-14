import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { siteContent } from "@/data/content";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

export function QuickGlanceSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const fanWrapRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const photos = siteContent.quickGlance.photos;
  const total = photos.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const activeIndexRef = useRef(0);
  const lastScrollBucketRef = useRef(0);
  const didDragRef = useRef(false);

  const goToIndex = useCallback(
    (nextIdx: number, dir?: 1 | -1) => {
      const normalized = ((nextIdx % total) + total) % total;
      if (normalized === activeIndexRef.current) return;
      setDirection(dir ?? (normalized > activeIndexRef.current ? 1 : -1));
      activeIndexRef.current = normalized;
      setActiveIndex(normalized);
    },
    [total]
  );

  const step = useCallback(
    (delta: 1 | -1) => {
      setDirection(delta);
      const next = (((activeIndexRef.current + delta) % total) + total) % total;
      activeIndexRef.current = next;
      setActiveIndex(next);
    },
    [total]
  );

  useEffect(() => {
    const durationScale = reducedMotion ? 1.8 : 1;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".glance-heading-reveal",
        { yPercent: 110, opacity: 0 },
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
        ".glance-reveal",
        { opacity: 0, y: 40, filter: "blur(8px)" },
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

      gsap.fromTo(
        ".glance-fan-left",
        { x: 40, rotate: 0, scale: 0.9, opacity: 0 },
        {
          x: 0,
          rotate: -10,
          scale: 1,
          opacity: 1,
          duration: 1.0 * durationScale,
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
          duration: 1.0 * durationScale,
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
          duration: 0.95 * durationScale,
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

      // Scroll-linked stack progression (no pinning, no scroll hijacking)
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top 75%",
        end: "bottom 25%",
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const bucket = Math.min(total - 1, Math.floor(self.progress * total));
          if (bucket !== lastScrollBucketRef.current) {
            const dir: 1 | -1 = bucket > lastScrollBucketRef.current ? 1 : -1;
            lastScrollBucketRef.current = bucket;
            goToIndex(bucket, dir);
          }
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [goToIndex, reducedMotion, total]);

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -45 || info.velocity.x < -300) {
      step(1);
    } else if (info.offset.x > 45 || info.velocity.x > 300) {
      step(-1);
    }
    requestAnimationFrame(() => {
      didDragRef.current = false;
    });
  };

  const frontPhoto = photos[activeIndex];
  const nextPhoto = photos[(activeIndex + 1) % total];
  const prevPhoto = photos[(activeIndex - 1 + total) % total];

  const springTransition = reducedMotion
    ? { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const }
    : { type: "spring" as const, stiffness: 280, damping: 24, mass: 0.85 };

  return (
    <section ref={sectionRef} className="relative py-12 sm:py-24">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Left Copy */}
        <div className="lg:col-span-6">
          <div className="overflow-hidden font-mono text-[10px] -mx-[0.15em] -mt-[0.15em] -mb-[0.22em]">
            <p className="glance-heading-reveal px-[0.15em] pt-[0.15em] pb-[0.22em] uppercase leading-[1.3] tracking-[0.28em] text-zinc-500">
              {siteContent.quickGlance.eyebrow}
            </p>
          </div>
          <div className="mt-3">
            <div className="overflow-hidden text-3xl sm:text-5xl -mx-[0.08em] -mt-[0.12em] -mb-[0.24em]">
              <h2 className="glance-heading-reveal px-[0.08em] pt-[0.12em] pb-[0.24em] font-bold leading-[1.15] tracking-tight text-[var(--text-primary)]">
                {siteContent.quickGlance.headingRegular}{" "}
                <span className="bg-gradient-to-r from-pink-500 via-rose-400 to-orange-400 bg-clip-text pr-2 font-serif font-normal italic text-transparent drop-shadow-[0_0_22px_rgba(244,63,94,0.32)]">
                  {siteContent.quickGlance.headingItalic}
                </span>
              </h2>
            </div>
          </div>

          <div className="mt-6 space-y-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-[15px]">
            {siteContent.quickGlance.paragraphs.map((p, idx) => (
              <p key={idx} className="glance-reveal">
                {p}
              </p>
            ))}
          </div>
        </div>

        {/* Right Interactive Portrait Fan Stack */}
        <div className="flex flex-col items-center lg:col-span-6">
          <div
            ref={fanWrapRef}
            tabIndex={0}
            role="region"
            aria-roledescription="carousel"
            aria-label="Viraj Thukrul portrait stack — click, swipe, or use left and right arrow keys to cycle photos"
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") {
                e.preventDefault();
                step(1);
              } else if (e.key === "ArrowLeft") {
                e.preventDefault();
                step(-1);
              }
            }}
            className="glance-fan-wrap group relative flex h-[310px] w-full select-none items-center justify-center overflow-x-clip rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-primary)] sm:h-[400px]"
          >
            {/* Left tilted background card */}
            <button
              type="button"
              aria-label="Previous portrait"
              onClick={() => step(-1)}
              className="glance-fan-left absolute h-64 w-48 -translate-x-14 -rotate-[10deg] cursor-pointer overflow-hidden rounded-[24px] border border-white/15 bg-gradient-to-b from-zinc-800 to-zinc-950 shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-x-20 group-hover:-rotate-[13deg] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 sm:h-[304px] sm:w-56"
            >
              <img
                src={prevPhoto.src}
                alt={prevPhoto.alt}
                width={prevPhoto.width}
                height={prevPhoto.height}
                loading="lazy"
                draggable={false}
                className="h-full w-full object-cover object-top opacity-75 transition-opacity duration-300 group-hover:opacity-90"
              />
            </button>

            {/* Right tilted background card */}
            <button
              type="button"
              aria-label="Next portrait"
              onClick={() => step(1)}
              className="glance-fan-right absolute h-64 w-48 translate-x-14 rotate-[10deg] cursor-pointer overflow-hidden rounded-[24px] border border-white/15 bg-gradient-to-b from-zinc-800 to-zinc-950 shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-20 group-hover:rotate-[13deg] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 sm:h-[304px] sm:w-56"
            >
              <img
                src={nextPhoto.src}
                alt={nextPhoto.alt}
                width={nextPhoto.width}
                height={nextPhoto.height}
                loading="lazy"
                draggable={false}
                className="h-full w-full object-cover object-top opacity-75 transition-opacity duration-300 group-hover:opacity-90"
              />
            </button>

            {/* Center interactive front portrait card */}
            <div className="glance-fan-center relative z-10 h-72 w-52 sm:h-[336px] sm:w-64">
              <AnimatePresence mode="popLayout" custom={direction} initial={false}>
                <motion.div
                  key={frontPhoto.src}
                  custom={direction}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.45}
                  onDragStart={() => {
                    didDragRef.current = true;
                  }}
                  onDragEnd={handleDragEnd}
                  onClick={() => {
                    if (didDragRef.current) return;
                    step(1);
                  }}
                  initial={{
                    x: direction * 36,
                    rotate: direction * 4,
                    scale: 0.94,
                    opacity: 0,
                  }}
                  animate={{
                    x: 0,
                    rotate: 0,
                    scale: 1,
                    opacity: 1,
                    transition: springTransition,
                  }}
                  exit={{
                    x: direction * -150,
                    rotate: direction * -12,
                    scale: 0.92,
                    opacity: 0,
                    transition: springTransition,
                  }}
                  whileHover={{ y: -6, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  style={{ touchAction: "pan-y" }}
                  className="absolute inset-0 cursor-grab overflow-hidden rounded-[26px] border border-white/20 bg-gradient-to-b from-[#1a1a22] to-[#08080a] shadow-[0_24px_60px_rgba(0,0,0,0.85)] active:cursor-grabbing"
                >
                  <img
                    src={frontPhoto.src}
                    alt={frontPhoto.alt}
                    width={frontPhoto.width}
                    height={frontPhoto.height}
                    loading="lazy"
                    draggable={false}
                    className="h-full w-full object-cover object-top"
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Active Photo Indicator Dots */}
          <div
            className="mt-3 flex items-center justify-center gap-2"
            role="tablist"
            aria-label="Select portrait photo"
          >
            {photos.map((photo, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={photo.src}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Show portrait ${idx + 1} of ${total}`}
                  onClick={() => goToIndex(idx, idx > activeIndex ? 1 : -1)}
                  className={`h-2 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 ${
                    isActive
                      ? "w-6 bg-gradient-to-r from-pink-500 to-orange-400"
                      : "w-2 bg-zinc-400/40 hover:bg-zinc-400/70 dark:bg-white/20 dark:hover:bg-white/40"
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
