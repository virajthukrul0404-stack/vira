import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Sparkle } from "lucide-react";
import { siteContent } from "@/data/content";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const BASE_SPEED_PX_PER_SEC = 70; // 60–80px/s constant marquee speed
const REDUCED_MOTION_FACTOR = 0.25; // 25% speed under prefers-reduced-motion

function RibbonUnit({ measureRef }: { measureRef?: React.Ref<HTMLDivElement> }) {
  return (
    <div ref={measureRef} className="flex shrink-0 items-center gap-6 pr-6">
      {siteContent.ribbons.map((word, idx) => (
        <span key={`${word}-${idx}`} className="flex items-center gap-6">
          <span className="font-display whitespace-nowrap text-xs font-extrabold uppercase tracking-[0.22em] sm:text-sm">
            {word}
          </span>
          <Sparkle className="h-3.5 w-3.5 shrink-0 fill-current" />
        </span>
      ))}
    </div>
  );
}

function RibbonHalf({
  copies,
  halfRef,
  unitMeasureRef,
}: {
  copies: number;
  halfRef: React.Ref<HTMLDivElement>;
  unitMeasureRef?: React.Ref<HTMLDivElement>;
}) {
  return (
    <div ref={halfRef} className="flex shrink-0 items-center">
      {Array.from({ length: copies }).map((_, idx) => (
        <RibbonUnit
          key={idx}
          measureRef={idx === 0 ? unitMeasureRef : undefined}
        />
      ))}
    </div>
  );
}

export function CrossingRibbons() {
  const reducedMotion = useReducedMotion();
  const [copiesPerHalf, setCopiesPerHalf] = useState(4);

  const unitMeasureRef = useRef<HTMLDivElement>(null);
  const backTrackRef = useRef<HTMLDivElement>(null);
  const backHalfRef = useRef<HTMLDivElement>(null);
  const frontTrackRef = useRef<HTMLDivElement>(null);
  const frontHalfRef = useRef<HTMLDivElement>(null);

  // Ensure one set is at least 2x the viewport width, recalculated on resize
  useEffect(() => {
    const updateCopies = () => {
      const unitEl = unitMeasureRef.current;
      if (!unitEl) return;
      const unitWidth = unitEl.offsetWidth;
      if (unitWidth <= 0) return;

      const minSetWidth = Math.max(window.innerWidth * 2, 1440);
      const needed = Math.max(2, Math.ceil(minSetWidth / unitWidth));
      setCopiesPerHalf((prev) => (prev === needed ? prev : needed));
    };

    updateCopies();

    const ro = new ResizeObserver(updateCopies);
    if (unitMeasureRef.current) ro.observe(unitMeasureRef.current);
    window.addEventListener("resize", updateCopies, { passive: true });
    void document.fonts?.ready.then(updateCopies);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", updateCopies);
    };
  }, []);

  // Run continuous opposing GSAP marquees; never pause on hover, keep running on tab refocus
  useLayoutEffect(() => {
    const backTrack = backTrackRef.current;
    const backHalf = backHalfRef.current;
    const frontTrack = frontTrackRef.current;
    const frontHalf = frontHalfRef.current;
    if (!backTrack || !backHalf || !frontTrack || !frontHalf) return;

    const speed = reducedMotion
      ? BASE_SPEED_PX_PER_SEC * REDUCED_MOTION_FACTOR
      : BASE_SPEED_PX_PER_SEC;

    let backTween: gsap.core.Tween | null = null;
    let frontTween: gsap.core.Tween | null = null;
    let lastWidth = 0;

    const setupTweens = () => {
      const backWidth = backHalf.offsetWidth;
      const frontWidth = frontHalf.offsetWidth;
      if (backWidth <= 0 || frontWidth <= 0) return;
      if (frontWidth === lastWidth && backTween && frontTween) return;
      lastWidth = frontWidth;

      backTween?.kill();
      frontTween?.kill();

      backTween = gsap.fromTo(
        backTrack,
        { x: -backWidth },
        {
          x: 0,
          duration: backWidth / speed,
          ease: "none",
          repeat: -1,
          force3D: true,
        }
      );

      frontTween = gsap.fromTo(
        frontTrack,
        { x: 0 },
        {
          x: -frontWidth,
          duration: frontWidth / speed,
          ease: "none",
          repeat: -1,
          force3D: true,
        }
      );
    };

    setupTweens();

    const handleVisibility = () => {
      if (!document.hidden) {
        backTween?.play();
        frontTween?.play();
      }
    };

    const ro = new ResizeObserver(setupTweens);
    ro.observe(frontHalf);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      ro.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
      backTween?.kill();
      frontTween?.kill();
    };
  }, [copiesPerHalf, reducedMotion]);

  return (
    <section
      aria-label="Core capabilities banner"
      className="relative left-1/2 w-screen -translate-x-1/2 overflow-hidden py-14 sm:py-20"
    >
      <div className="relative h-28 sm:h-32">
        {/* Back Crimson Ribbon — moves right continuously */}
        <div
          aria-hidden="true"
          className="absolute inset-x-[-6%] top-1/2 -translate-y-1/2 rotate-[2.4deg] bg-[#6f0f12] py-3 text-white/35 shadow-lg [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]"
        >
          <div
            ref={backTrackRef}
            className="flex w-max will-change-transform"
          >
            <RibbonHalf copies={copiesPerHalf} halfRef={backHalfRef} />
            <RibbonHalf copies={copiesPerHalf} halfRef={null} />
          </div>
        </div>

        {/* Front Bright Red Ribbon — moves left continuously */}
        <div className="absolute inset-x-[-6%] top-1/2 -translate-y-1/2 -rotate-[2.4deg] bg-[#dc2626] py-3.5 text-white shadow-[0_14px_45px_rgba(220,38,38,0.38)] [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
          <div
            ref={frontTrackRef}
            className="flex w-max will-change-transform"
          >
            <RibbonHalf
              copies={copiesPerHalf}
              halfRef={frontHalfRef}
              unitMeasureRef={unitMeasureRef}
            />
            <RibbonHalf copies={copiesPerHalf} halfRef={null} />
          </div>
        </div>
      </div>
    </section>
  );
}
