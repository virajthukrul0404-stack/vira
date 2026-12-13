import { siteContent } from "@/data/content";
import { PageTransition } from "@/components/layout/PageTransition";
import { CTASection } from "@/components/common/CTASection";
import { Footer } from "@/components/layout/Footer";

export function UsesPage() {
  return (
    <PageTransition>
      <section className="pt-32 pb-16 sm:pt-40">
        <div className="text-center">
          <h1 className="font-display text-5xl font-black uppercase tracking-[-0.04em] text-[var(--text-primary)] sm:text-7xl md:text-8xl">
            {siteContent.usesPage.heroTitle}
          </h1>
          <p className="mt-4 text-[10px] font-medium uppercase tracking-[0.4em] text-zinc-500 sm:text-xs">
            {siteContent.usesPage.heroCaps}
          </p>
          <p className="mt-1 font-serif text-3xl italic text-[var(--text-primary)] sm:text-4xl">
            {siteContent.usesPage.heroItalic}
          </p>
        </div>

        <div className="mx-auto mt-16 grid max-w-4xl grid-cols-1 gap-4 md:grid-cols-2">
          {siteContent.usesPage.items.map((item) => (
            <div
              key={item.category}
              className="rounded-[26px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--border-hover)]"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-500">
                  {item.category}
                </span>
                {item.isPlaceholder && (
                  <span className="rounded-full border border-[var(--border-subtle)] px-2 py-0.5 font-mono text-[9px] text-zinc-500">
                    PLACEHOLDER
                  </span>
                )}
              </div>
              <h2 className="mt-3 text-lg font-bold text-[var(--text-primary)]">
                {item.name}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {item.description}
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
