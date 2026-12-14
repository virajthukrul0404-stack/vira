import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  Award,
  ExternalLink,
  Github,
  Monitor,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { siteContent, ProjectItem } from "@/data/content";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

function ProjectMockupCard({ project }: { project: ProjectItem }) {
  return (
    <div
      className="project-mockup-card group relative overflow-hidden rounded-[24px] p-3.5 shadow-2xl sm:rounded-[28px] sm:p-5"
      style={{ background: project.backdropGradient }}
    >
      <div className="grid grid-cols-12 gap-3">
        {/* Left stacked 2 phone mockups */}
        <div className="col-span-12 flex flex-row gap-3 sm:col-span-4 sm:flex-col">
          {[project.mockups.mobilePrimary, project.mockups.mobileSecondary].map(
            (img, idx) => (
              <div
                key={idx}
                className="mockup-parallax relative flex-1 overflow-hidden rounded-2xl border border-white/20 bg-[#09090c] p-3 shadow-xl"
              >
                {img ? (
                  <img
                    src={img}
                    alt={`${project.title} mobile preview ${idx + 1}`}
                    loading="lazy"
                    className="h-full w-full rounded-xl object-cover"
                  />
                ) : (
                  <div className="flex h-32 flex-col justify-between sm:h-40">
                    <div className="flex items-center justify-between">
                      <span className="h-1.5 w-8 rounded-full bg-white/20" />
                      <Smartphone className="h-3 w-3 text-zinc-500" />
                    </div>
                    <div>
                      <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-zinc-500">
                        HIGHLIGHT 0{idx + 1}
                      </div>
                      <div className="mt-1 text-xs font-bold text-white">
                        {project.title}
                      </div>
                      <div className="mt-1.5 line-clamp-3 text-[9px] leading-relaxed text-zinc-400">
                        {project.bullets[idx] ?? project.subtitle}
                      </div>
                    </div>
                    <div className="rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1 text-center font-mono text-[8px] uppercase tracking-wider text-zinc-400">
                      {project.tech[idx] ?? project.role ?? "Production"}
                    </div>
                  </div>
                )}
              </div>
            )
          )}
        </div>

        {/* Right laptop/desktop mockup */}
        <div className="col-span-12 sm:col-span-8">
          <div className="mockup-parallax relative flex h-full min-h-[210px] flex-col justify-between overflow-hidden rounded-2xl border border-white/20 bg-[#09090c] p-4 shadow-2xl sm:min-h-[340px] sm:p-5">
            {project.mockups.desktop ? (
              <img
                src={project.mockups.desktop}
                alt={`${project.title} desktop preview`}
                loading="lazy"
                className="h-full w-full rounded-xl object-cover"
              />
            ) : (
              <>
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-red-500/80" />
                    <span className="h-2 w-2 rounded-full bg-amber-400/80" />
                    <span className="h-2 w-2 rounded-full bg-emerald-400/80" />
                  </div>
                  <div className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-0.5 font-mono text-[9px] text-zinc-400">
                    <Monitor className="h-2.5 w-2.5" />
                    <span>
                      {project.liveUrl
                        ? project.liveUrl.replace(/^https?:\/\//, "")
                        : "github.com/virajthukrul0404-stack"}
                    </span>
                  </div>
                </div>

                <div className="my-auto py-6 text-center">
                  <span className="inline-block rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 font-mono text-[9px] uppercase tracking-[0.2em] text-zinc-300">
                    {project.role ?? "Featured Project"}
                  </span>
                  <h4 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                    {project.title}
                  </h4>
                  <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-zinc-400">
                    {project.subtitle}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                  <div className="flex flex-wrap gap-1.5">
                    {project.tech.slice(0, 4).map((t) => (
                      <span
                        key={t}
                        className="rounded-md bg-white/[0.06] px-2 py-0.5 font-mono text-[9px] text-zinc-300"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <span className="font-mono text-[9px] text-zinc-400">
                    {project.liveUrl ? "LIVE" : "GITHUB"}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function SelectedWorkSection({ showSeeMore = true }: { showSeeMore?: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const ctx = gsap.context(() => {
      const blocks = gsap.utils.toArray<HTMLElement>(".project-block");

      blocks.forEach((block, index) => {
        ScrollTrigger.create({
          trigger: block,
          start: "top 55%",
          end: "bottom 45%",
          onEnter: () => setActiveIndex(index),
          onEnterBack: () => setActiveIndex(index),
        });
      });

      const syncTimelineProgress = (progress: number) => {
        const clamped = Math.max(0, Math.min(1, progress));
        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scaleY(${clamped})`;
        }
        if (knobRef.current && trackRef.current) {
          const trackHeight = trackRef.current.clientHeight;
          const knobHalf = knobRef.current.offsetHeight / 2;
          const y = clamped * trackHeight - knobHalf;
          knobRef.current.style.transform = `translate3d(-50%, ${y}px, 0)`;
        }
      };

      ScrollTrigger.create({
        trigger: ".projects-list-container",
        start: "top 60%",
        end: "bottom 60%",
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => syncTimelineProgress(self.progress),
        onRefresh: (self) => syncTimelineProgress(self.progress),
      });

      blocks.forEach((block) => {
        gsap.fromTo(
          block,
          { opacity: 0, y: 40, filter: "blur(8px)" },
          {
            opacity: 1,
            y: 0,
            filter: "none",
            duration: reducedMotion ? 1.6 : 0.85,
            ease: "power3.out",
            clearProps: "transform,filter",
            scrollTrigger: {
              trigger: block,
              start: "top 80%",
              once: true,
              invalidateOnRefresh: true,
            },
          }
        );
      });

      if (!reducedMotion) {
        gsap.utils.toArray<HTMLElement>(".mockup-parallax").forEach((el) => {
          gsap.fromTo(
            el,
            { yPercent: -8 },
            {
              yPercent: 8,
              ease: "none",
              scrollTrigger: {
                trigger: el,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
                invalidateOnRefresh: true,
              },
            }
          );
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const activeProject = siteContent.projects[activeIndex] ?? siteContent.projects[0];

  return (
    <section ref={sectionRef} id="work" className="relative py-12 sm:py-24">
      <div className="projects-list-container relative grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left Sticky Project Details (Desktop) */}
        <div className="hidden lg:col-span-5 lg:block">
          <div className="sticky top-28">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeProject.id}
                initial={
                  reducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 16, filter: "blur(6px)" }
                }
                animate={{ opacity: 1, y: 0, filter: "none" }}
                exit={
                  reducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: -12, filter: "blur(6px)" }
                }
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="flex items-center gap-3">
                  <span
                    className="h-0.5 w-6 rounded-full"
                    style={{ backgroundColor: activeProject.accentColor }}
                  />
                  <h2 className="text-3xl font-bold tracking-tight text-[var(--text-primary)] xl:text-4xl">
                    {activeProject.title}
                  </h2>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {activeProject.summary}
                </p>

                <ul className="mt-6 space-y-3">
                  {activeProject.bullets.map((bullet, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-[13px] leading-snug text-zinc-700 dark:text-zinc-300"
                    >
                      <Sparkles
                        className="mt-0.5 h-3.5 w-3.5 shrink-0"
                        style={{ color: activeProject.accentColor }}
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 flex flex-wrap gap-2">
                  {activeProject.tech.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-lg border border-[var(--border-subtle)] bg-black/[0.03] px-2.5 py-1 font-mono text-[11px] font-medium text-zinc-700 dark:bg-[#0d0d10] dark:text-zinc-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  {activeProject.liveUrl && (
                    <a
                      href={activeProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.03] hover:border-[var(--border-hover)]"
                    >
                      <span>Live Demo</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  <a
                    href={activeProject.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] px-4 py-1.5 text-xs font-medium text-zinc-500 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.03] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)] dark:text-zinc-400"
                  >
                    <Github className="h-3.5 w-3.5" />
                    <span>Source</span>
                  </a>
                  {"certificateUrl" in activeProject && activeProject.certificateUrl && (
                    <a
                      href={activeProject.certificateUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/10 px-4 py-1.5 text-xs font-medium text-amber-700 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.03] hover:border-amber-400/60 dark:text-amber-300"
                    >
                      <Award className="h-3.5 w-3.5" />
                      <span>Certificate</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Center Vertical Scroll Progress Track with Avatar Knob */}
        <div className="hidden lg:col-span-1 lg:flex lg:justify-center">
          <div
            ref={trackRef}
            className="sticky top-28 h-[52vh] w-[3px] rounded-full bg-zinc-300/40 dark:bg-white/10"
          >
            <div
              ref={progressBarRef}
              style={{ transformOrigin: "top", transform: "scaleY(0)" }}
              className="h-full w-full rounded-full bg-gradient-to-b from-amber-400 via-red-500 to-purple-500 will-change-transform"
            />
            <div
              ref={knobRef}
              style={{ top: 0, transform: "translate3d(-50%, -18px, 0)" }}
              className="absolute left-1/2 flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border-2 border-white/30 bg-[#0d0d10] shadow-[0_0_20px_rgba(0,0,0,0.65)] will-change-transform"
            >
              <img
                src={siteContent.profile.avatarImage ?? siteContent.profile.githubAvatarUrl}
                alt={siteContent.profile.fullName}
                width={36}
                height={36}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Right Project Mockup Stack */}
        <div className="space-y-12 lg:col-span-6 lg:space-y-20">
          {siteContent.projects.map((project) => (
            <div key={project.id} className="project-block space-y-5">
              {/* Mobile/Tablet Header */}
              <div className="lg:hidden">
                <div className="flex items-center gap-3">
                  <span
                    className="h-0.5 w-5 rounded-full"
                    style={{ backgroundColor: project.accentColor }}
                  />
                  <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                    {project.title}
                  </h2>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {project.summary}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {project.tech.slice(0, 6).map((tech) => (
                    <span
                      key={tech}
                      className="rounded-lg border border-[var(--border-subtle)] bg-black/[0.03] px-2.5 py-0.5 font-mono text-[10px] text-zinc-600 dark:bg-[#0d0d10] dark:text-zinc-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.03] hover:border-[var(--border-hover)]"
                    >
                      <span>Live Demo</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] px-4 py-1.5 text-xs font-medium text-zinc-500 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.03] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)] dark:text-zinc-400"
                  >
                    <Github className="h-3.5 w-3.5" />
                    <span>Source</span>
                  </a>
                  {"certificateUrl" in project && project.certificateUrl && (
                    <a
                      href={project.certificateUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/10 px-4 py-1.5 text-xs font-medium text-amber-700 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.03] hover:border-amber-400/60 dark:text-amber-300"
                    >
                      <Award className="h-3.5 w-3.5" />
                      <span>Certificate</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>

              <ProjectMockupCard project={project} />
            </div>
          ))}
        </div>
      </div>

      {/* Bottom See More Projects CTA */}
      {showSeeMore && (
        <div className="mt-14 flex justify-center">
          <Link
            to="/projects"
            className="group inline-flex items-center gap-3 text-sm font-medium text-zinc-500 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.03] hover:text-[var(--text-primary)] dark:text-zinc-400 dark:hover:text-white"
          >
            <span>See more projects</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] transition-transform duration-300 group-hover:translate-x-1 group-hover:border-[var(--border-hover)]">
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        </div>
      )}
    </section>
  );
}
