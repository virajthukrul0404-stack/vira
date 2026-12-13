import { siteContent } from "@/data/content";
import { PageTransition } from "@/components/layout/PageTransition";
import { CTASection } from "@/components/common/CTASection";
import { Footer } from "@/components/layout/Footer";

interface LegalPageProps {
  type: "privacy" | "terms";
}

export function LegalPage({ type }: LegalPageProps) {
  const isPrivacy = type === "privacy";
  const sections = isPrivacy
    ? [
        {
          num: "01",
          title: "Introduction",
          body: `This portfolio website for ${siteContent.profile.fullName} respects your privacy. No third-party ad trackers or invasive behavioral cookies are used.`,
        },
        {
          num: "02",
          title: "Local Preferences",
          body: "Theme mode (dark/light) and guestbook preview entries are stored strictly in your browser's localStorage and never leave your device.",
        },
        {
          num: "03",
          title: "Contact",
          body: `For any questions regarding this site or project inquiries, contact ${siteContent.profile.email}.`,
        },
      ]
    : [
        {
          num: "01",
          title: "Overview",
          body: `All original project summaries, code links, and personal branding belong to ${siteContent.profile.fullName}.`,
        },
        {
          num: "02",
          title: "External Links",
          body: "Links to GitHub repositories, live Vercel deployments, and LinkedIn navigate to external platforms governed by their respective terms.",
        },
        {
          num: "03",
          title: "Contact",
          body: `Reach out at ${siteContent.profile.email} for collaboration or permissions.`,
        },
      ];

  return (
    <PageTransition>
      <section className="pt-32 pb-16 sm:pt-40">
        <div className="text-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-zinc-500">
            LEGAL NOTICE
          </p>
          <h1 className="mt-3 font-display text-4xl font-black uppercase tracking-[-0.04em] text-[var(--text-primary)] sm:text-6xl md:text-7xl">
            {isPrivacy ? "PRIVACY POLICY" : "TERMS & CONDITIONS"}
          </h1>
        </div>

        <div className="mx-auto mt-16 max-w-3xl divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
          {sections.map((sec) => (
            <div key={sec.num} className="relative py-10">
              <span className="font-display text-5xl font-black text-zinc-500/15 sm:text-6xl">
                {sec.num}
              </span>
              <h2 className="-mt-5 text-2xl font-bold text-[var(--text-primary)]">
                {sec.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {sec.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      <CTASection />
      <Footer />
    </PageTransition>
  );
}
