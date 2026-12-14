import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Github } from "lucide-react";
import { siteContent } from "@/data/content";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

function generateFallbackContributions(): {
  total: number;
  days: ContributionDay[];
} {
  const days: ContributionDay[] = [];
  const today = new Date();
  let total = 0;

  for (let i = 364; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const seed = (d.getDate() * 17 + (d.getMonth() + 1) * 31 + i * 7) % 19;
    const count = seed < 9 ? 0 : seed < 13 ? 2 : seed < 16 ? 5 : seed < 18 ? 9 : 14;
    const level: 0 | 1 | 2 | 3 | 4 =
      count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : count <= 9 ? 3 : 4;
    total += count;
    days.push({
      date: d.toISOString().slice(0, 10),
      count,
      level,
    });
  }
  return { total, days };
}

const LEVEL_CLASSES: Record<number, string> = {
  0: "bg-zinc-200 dark:bg-[#161b22]",
  1: "bg-emerald-200 dark:bg-[#0e4429]",
  2: "bg-emerald-400 dark:bg-[#006d32]",
  3: "bg-emerald-500 dark:bg-[#26a641]",
  4: "bg-emerald-600 dark:bg-[#39d353]",
};

export function GitHubHeatmap() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const [days, setDays] = useState<ContributionDay[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [isFallback, setIsFallback] = useState<boolean>(false);
  const [hovered, setHovered] = useState<{
    day: ContributionDay;
    x: number;
    y: number;
  } | null>(null);

  useEffect(() => {
    let active = true;
    const url = `https://github-contributions-api.jogruber.de/v4/${siteContent.profile.githubUsername}?y=last`;

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load contributions");
        return res.json();
      })
      .then((json: { total?: { lastYear?: number }; contributions?: ContributionDay[] }) => {
        if (!active) return;
        if (Array.isArray(json.contributions) && json.contributions.length > 0) {
          setDays(json.contributions);
          const sum =
            json.total?.lastYear ??
            json.contributions.reduce((acc, item) => acc + item.count, 0);
          setTotal(sum);
          setIsFallback(false);
        } else {
          throw new Error("Empty payload");
        }
      })
      .catch(() => {
        if (!active) return;
        const fb = generateFallbackContributions();
        setDays(fb.days);
        setTotal(fb.total);
        setIsFallback(true);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const durationScale = reducedMotion ? 1.8 : 1;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".heatmap-heading-reveal",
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
        ".heatmap-card-reveal",
        { opacity: 0, y: 40, filter: "blur(8px)" },
        {
          opacity: 1,
          y: 0,
          filter: "none",
          duration: 0.85 * durationScale,
          ease: "power3.out",
          clearProps: "transform,filter",
          scrollTrigger: {
            trigger: ".heatmap-card-reveal",
            start: "top 80%",
            once: true,
            invalidateOnRefresh: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const weeks = useMemo(() => {
    const cols: ContributionDay[][] = [];
    for (let i = 0; i < days.length; i += 7) {
      cols.push(days.slice(i, i + 7));
    }
    return cols;
  }, [days]);

  const monthMarkers = useMemo(() => {
    const labels: { colIndex: number; label: string }[] = [];
    let lastMonth = -1;
    weeks.forEach((week, colIndex) => {
      const first = week[0];
      if (!first) return;
      const m = new Date(first.date).getMonth();
      if (m !== lastMonth) {
        lastMonth = m;
        labels.push({
          colIndex,
          label: new Date(first.date).toLocaleString("en-US", { month: "short" }),
        });
      }
    });
    return labels;
  }, [weeks]);

  return (
    <section ref={sectionRef} className="relative py-16 sm:py-24">
      <div className="text-center">
        <div className="overflow-hidden font-mono text-[10px] -mx-[0.15em] -mt-[0.15em] -mb-[0.22em]">
          <p className="heatmap-heading-reveal px-[0.15em] pt-[0.15em] pb-[0.22em] uppercase leading-[1.3] tracking-[0.28em] text-zinc-500">
            {siteContent.aboutPage.githubSection.eyebrow}
          </p>
        </div>
        <div className="mt-2">
          <div className="overflow-hidden text-3xl sm:text-5xl -mx-[0.08em] -mt-[0.12em] -mb-[0.24em]">
            <h2 className="heatmap-heading-reveal px-[0.08em] pt-[0.12em] pb-[0.24em] font-bold leading-[1.15] tracking-tight text-[var(--text-primary)]">
              {siteContent.aboutPage.githubSection.headingRegular}
            </h2>
          </div>
        </div>
        <div className="overflow-hidden font-serif text-3xl sm:text-5xl -mx-[0.12em] -mt-[0.12em] -mb-[0.24em]">
          <p className="heatmap-heading-reveal bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500 bg-clip-text px-[0.12em] pt-[0.12em] pb-[0.24em] font-normal italic leading-[1.2] text-transparent">
            {siteContent.aboutPage.githubSection.headingItalic}
          </p>
        </div>
      </div>

      <div className="heatmap-card-reveal mx-auto mt-12 max-w-4xl">
        {/* Top Meta */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <a
            href={`https://github.com/${siteContent.profile.githubUsername}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 font-medium text-[var(--text-primary)] transition-colors hover:text-emerald-400"
          >
            <Github className="h-4 w-4" />
            <span>
              {total} contributions in the last year
              {isFallback ? " (offline preview)" : ""}
            </span>
          </a>

          <div className="flex items-center gap-1.5 font-mono text-[10px] text-zinc-500">
            <span>Less</span>
            {[0, 1, 2, 3, 4].map((lvl) => (
              <span
                key={lvl}
                className={`h-3 w-3 rounded-[3px] ${LEVEL_CLASSES[lvl]}`}
              />
            ))}
            <span>More</span>
          </div>
        </div>

        {/* Heatmap Grid */}
        <div className="relative overflow-x-auto pb-2">
          <div className="inline-block min-w-full">
            {/* Month Labels */}
            <div className="mb-2 flex pl-9 font-mono text-[10px] text-zinc-500">
              {weeks.map((_, idx) => {
                const match = monthMarkers.find((m) => m.colIndex === idx);
                return (
                  <div key={idx} className="w-[14px] shrink-0 sm:w-[15px]">
                    {match ? match.label : ""}
                  </div>
                );
              })}
            </div>

            <div className="flex items-start gap-2">
              {/* Day Labels */}
              <div className="flex flex-col justify-between py-1 pr-1 font-mono text-[10px] text-zinc-500 h-[98px]">
                <span>Mon</span>
                <span>Wed</span>
                <span>Fri</span>
              </div>

              {/* Weeks Columns */}
              <div className="flex gap-[3px]">
                {weeks.map((week, wIdx) => (
                  <div key={wIdx} className="flex flex-col gap-[3px]">
                    {week.map((day) => (
                      <button
                        key={day.date}
                        type="button"
                        aria-label={`${day.count} contributions on ${day.date}`}
                        onMouseEnter={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          const parentRect =
                            e.currentTarget
                              .closest(".relative")
                              ?.getBoundingClientRect() ?? rect;
                          setHovered({
                            day,
                            x: rect.left - parentRect.left + rect.width / 2,
                            y: rect.top - parentRect.top,
                          });
                        }}
                        onMouseLeave={() => setHovered(null)}
                        onFocus={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          const parentRect =
                            e.currentTarget
                              .closest(".relative")
                              ?.getBoundingClientRect() ?? rect;
                          setHovered({
                            day,
                            x: rect.left - parentRect.left + rect.width / 2,
                            y: rect.top - parentRect.top,
                          });
                        }}
                        onBlur={() => setHovered(null)}
                        className={`h-[11px] w-[11px] rounded-[2.5px] transition-transform duration-150 hover:scale-125 hover:ring-1 hover:ring-white/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 sm:h-[12px] sm:w-[12px] ${
                          LEVEL_CLASSES[day.level]
                        }`}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Floating Tooltip */}
          {hovered && (
            <div
              style={{
                left: hovered.x,
                top: Math.max(hovered.y - 44, 0),
              }}
              className="pointer-events-none absolute z-30 -translate-x-1/2 whitespace-nowrap rounded-lg border border-white/15 bg-[#121215] px-3 py-1.5 text-[11px] text-white shadow-xl"
            >
              <div className="font-semibold">
                {hovered.day.count} contribution{hovered.day.count === 1 ? "" : "s"}
              </div>
              <div className="font-mono text-[10px] text-zinc-400">
                {new Date(hovered.day.date).toLocaleDateString("en-US", {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
