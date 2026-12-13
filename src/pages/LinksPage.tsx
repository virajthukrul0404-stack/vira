import { ArrowRight, ArrowUpRight } from "lucide-react";
import { siteContent } from "@/data/content";
import { PageTransition } from "@/components/layout/PageTransition";
import { CTASection } from "@/components/common/CTASection";
import { Footer } from "@/components/layout/Footer";

const linkRows = [
  {
    num: "01",
    label: "GITHUB",
    href: siteContent.socials[0].href,
  },
  {
    num: "02",
    label: "LINKEDIN",
    href: siteContent.socials[1].href,
  },
  {
    num: "03",
    label: "EMAIL",
    href: siteContent.socials[2].href,
  },
  ...(siteContent.profile.showPhone
    ? [
        {
          num: "04",
          label: `PHONE (${siteContent.profile.phone})`,
          href: `tel:${siteContent.profile.phone.replace(/\s+/g, "")}`,
        },
      ]
    : []),
  {
    num: siteContent.profile.showPhone ? "05" : "04",
    label: "CLARIO LIVE",
    href: siteContent.projects[0].liveUrl ?? siteContent.projects[0].repoUrl,
  },
  {
    num: siteContent.profile.showPhone ? "06" : "05",
    label: "LEGALEASE AI",
    href: siteContent.projects[1].liveUrl ?? siteContent.projects[1].repoUrl,
  },
];

export function LinksPage() {
  return (
    <PageTransition>
      <section className="pt-32 pb-16 sm:pt-40">
        <div className="mb-14">
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-zinc-500">
            CONNECT &amp; PROFILES
          </p>
          <h1 className="mt-2 font-display text-[clamp(2.5rem,11vw,6rem)] font-black uppercase leading-[1.05] tracking-[-0.04em] text-[var(--text-primary)]">
            DIGITAL
            <span className="block">PRESENCE</span>
          </h1>
        </div>

        <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
          {linkRows.map((row) => (
            <a
              key={row.num}
              href={row.href}
              target={row.href.startsWith("http") ? "_blank" : undefined}
              rel={row.href.startsWith("http") ? "noopener noreferrer" : undefined}
              className="group flex items-center justify-between px-4 py-7 transition-colors duration-200 hover:bg-zinc-900 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-400 dark:hover:bg-white dark:hover:text-black dark:focus-visible:ring-white/60 sm:px-8 sm:py-9"
            >
              <div className="flex items-baseline gap-6 sm:gap-10">
                <span className="font-mono text-xs text-zinc-500 group-hover:text-current/60">
                  {row.num}
                </span>
                <span className="font-display text-2xl font-black uppercase tracking-tight sm:text-4xl md:text-5xl">
                  {row.label}
                </span>
              </div>

              <div className="flex items-center gap-4">
                <span className="hidden font-mono text-xs font-semibold uppercase tracking-[0.2em] opacity-0 transition-opacity duration-200 group-hover:opacity-100 sm:inline">
                  VISIT
                </span>
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-subtle)] transition-colors duration-200 group-hover:border-current">
                  <ArrowUpRight className="h-4 w-4 group-hover:hidden" />
                  <ArrowRight className="hidden h-4 w-4 group-hover:block" />
                </span>
              </div>
            </a>
          ))}
        </div>
      </section>

      <CTASection />
      <Footer />
    </PageTransition>
  );
}
