import { Sparkle } from "lucide-react";
import { siteContent } from "@/data/content";

function RibbonItems() {
  const repeated = [...siteContent.ribbons, ...siteContent.ribbons];
  return (
    <div className="flex shrink-0 items-center gap-6 pr-6">
      {repeated.map((word, idx) => (
        <span key={`${word}-${idx}`} className="flex items-center gap-6">
          <span className="font-display text-xs font-extrabold uppercase tracking-[0.22em] sm:text-sm">
            {word}
          </span>
          <Sparkle className="h-3.5 w-3.5 fill-current" />
        </span>
      ))}
    </div>
  );
}

export function CrossingRibbons() {
  return (
    <section
      aria-label="Core capabilities banner"
      className="relative left-1/2 w-screen -translate-x-1/2 overflow-hidden py-14 sm:py-20"
    >
      <div className="relative h-28 sm:h-32">
        {/* Back Crimson Ribbon */}
        <div
          aria-hidden="true"
          className="absolute inset-x-[-6%] top-1/2 -translate-y-1/2 rotate-[2.4deg] bg-[#6f0f12] py-3 text-white/35 shadow-lg [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]"
        >
          <div className="animate-marquee-right">
            <RibbonItems />
            <RibbonItems />
          </div>
        </div>

        {/* Front Bright Red Ribbon */}
        <div className="absolute inset-x-[-6%] top-1/2 -translate-y-1/2 -rotate-[2.4deg] bg-[#dc2626] py-3.5 text-white shadow-[0_14px_45px_rgba(220,38,38,0.38)] [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
          <div className="animate-marquee-left">
            <RibbonItems />
            <RibbonItems />
          </div>
        </div>
      </div>
    </section>
  );
}
