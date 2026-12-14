import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Award, BookOpen, ChevronDown, Clock } from "lucide-react";
import { siteContent } from "@/data/content";
import { PageTransition } from "@/components/layout/PageTransition";
import { CTASection } from "@/components/common/CTASection";
import { Footer } from "@/components/layout/Footer";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

export function BlogsPage() {
  const pageRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const [expandedSlug, setExpandedSlug] = useState<string | null>(
    siteContent.blogsPage.posts[0]?.slug ?? null
  );

  useEffect(() => {
    const durationScale = reducedMotion ? 1.8 : 1;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".blogs-hero-reveal",
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1.05 * durationScale,
          stagger: 0.1 * durationScale,
          ease: "power4.out",
          clearProps: "transform",
        }
      );

      gsap.fromTo(
        ".blog-card",
        { opacity: 0, y: 36, filter: "blur(6px)" },
        {
          opacity: 1,
          y: 0,
          filter: "none",
          duration: 0.8 * durationScale,
          stagger: 0.1 * durationScale,
          ease: "power3.out",
          clearProps: "transform,filter",
          scrollTrigger: {
            trigger: ".blogs-list",
            start: "top 82%",
            once: true,
            invalidateOnRefresh: true,
          },
        }
      );
    }, pageRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const togglePost = (slug: string) => {
    setExpandedSlug((prev) => (prev === slug ? null : slug));
  };

  return (
    <PageTransition>
      <section ref={pageRef} className="pt-32 pb-16 sm:pt-40">
        {/* Hero Header */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="overflow-hidden font-display text-5xl sm:text-7xl md:text-8xl -mx-[0.08em] -mt-[0.12em] -mb-[0.24em]">
            <h1 className="blogs-hero-reveal px-[0.08em] pt-[0.12em] pb-[0.24em] font-black uppercase leading-[1.05] tracking-normal text-[var(--text-primary)]">
              {siteContent.blogsPage.heroTitle}
            </h1>
          </div>
          <div className="mt-4">
            <div className="overflow-hidden text-[10px] sm:text-xs -mx-[0.15em] -mt-[0.15em] -mb-[0.22em]">
              <p className="blogs-hero-reveal px-[0.15em] pt-[0.15em] pb-[0.22em] font-medium uppercase leading-[1.3] tracking-[0.4em] text-zinc-500">
                {siteContent.blogsPage.heroCaps}
              </p>
            </div>
          </div>
          <div className="mt-2">
            <div className="overflow-hidden font-serif text-3xl sm:text-4xl -mx-[0.12em] -mt-[0.12em] -mb-[0.24em]">
              <p className="blogs-hero-reveal bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500 bg-clip-text px-[0.12em] pt-[0.12em] pb-[0.24em] italic leading-[1.2] text-transparent">
                {siteContent.blogsPage.heroItalic}
              </p>
            </div>
          </div>
        </div>

        {/* 3 Experience Blog Cards */}
        <div className="blogs-list mx-auto mt-14 max-w-4xl space-y-6">
          {siteContent.blogsPage.posts.map((post, idx) => {
            const isExpanded = expandedSlug === post.slug;
            const numLabel = String(idx + 1).padStart(2, "0");

            return (
              <article
                key={post.slug}
                className="blog-card group rounded-[28px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 transition-[border-color,box-shadow] duration-300 hover:border-[var(--border-hover)] hover:shadow-[0_0_28px_rgba(255,255,255,0.04)] sm:p-8"
              >
                {/* Meta Row */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded-full border border-purple-500/35 bg-purple-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-purple-600 dark:text-purple-300">
                      {numLabel} · {post.category}
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-500">
                      {post.date}
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-zinc-500">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{post.readTime}</span>
                  </span>
                </div>

                {/* Title & Summary */}
                <div className="mt-4">
                  <div className="overflow-hidden text-2xl sm:text-3xl -mx-[0.06em] -mt-[0.12em] -mb-[0.22em]">
                    <h2 className="px-[0.06em] pt-[0.12em] pb-[0.22em] font-bold leading-[1.2] tracking-tight text-[var(--text-primary)]">
                      {post.title}
                    </h2>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-[15px]">
                  {post.excerpt}
                </p>

                {/* Tags */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-lg border border-[var(--border-subtle)] bg-black/[0.03] px-2.5 py-1 font-mono text-[11px] text-zinc-600 dark:bg-white/[0.03] dark:text-zinc-400"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>

                {/* Expandable Full Story */}
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{
                        duration: reducedMotion ? 0.45 : 0.3,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="overflow-hidden"
                    >
                      <div className="mt-6 space-y-4 border-t border-[var(--border-subtle)] pt-5">
                        {post.paragraphs.map((para, pIdx) => (
                          <p
                            key={pIdx}
                            className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 sm:text-[15px]"
                          >
                            {para}
                          </p>
                        ))}

                        {post.highlights && post.highlights.length > 0 && (
                          <div className="rounded-2xl border border-[var(--border-subtle)] bg-black/[0.02] p-4 dark:bg-white/[0.02]">
                            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                              Key Highlights
                            </p>
                            <ul className="mt-2.5 space-y-1.5 text-xs text-zinc-600 dark:text-zinc-300 sm:text-[13px]">
                              {post.highlights.map((item) => (
                                <li key={item} className="flex items-start gap-2">
                                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gradient-to-r from-violet-500 to-pink-500" />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Action Row */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
                  <button
                    type="button"
                    onClick={() => togglePost(post.slug)}
                    aria-expanded={isExpanded}
                    className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-black/[0.03] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--border-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 dark:bg-white/[0.04]"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-purple-500" />
                    <span>{isExpanded ? "Show Less" : "Read Full Experience"}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-200 ${
                        isExpanded ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {"certificateUrl" in post && post.certificateUrl && (
                      <a
                        href={post.certificateUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/10 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-amber-700 transition-colors hover:border-amber-400/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 dark:text-amber-300"
                      >
                        <Award className="h-3.5 w-3.5" />
                        <span>Certificate</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                    {"linkedinUrl" in post && post.linkedinUrl && (
                      <a
                        href={post.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-600 transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 dark:text-zinc-300 dark:hover:text-white"
                      >
                        <span>LinkedIn Post</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <CTASection />
      <Footer />
    </PageTransition>
  );
}
