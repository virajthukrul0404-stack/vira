import { siteContent } from "@/data/content";
import { PageTransition } from "@/components/layout/PageTransition";
import { CTASection } from "@/components/common/CTASection";
import { Footer } from "@/components/layout/Footer";

export function BlogsPage() {
  return (
    <PageTransition>
      <section className="pt-32 pb-16 sm:pt-40">
        <div className="text-center">
          <h1 className="font-display text-5xl font-black uppercase tracking-[-0.04em] text-[var(--text-primary)] sm:text-7xl md:text-8xl">
            {siteContent.blogsPage.heroTitle}
          </h1>
          <p className="mt-4 text-[10px] font-medium uppercase tracking-[0.4em] text-zinc-500 sm:text-xs">
            {siteContent.blogsPage.heroCaps}
          </p>
          <p className="mt-1 font-serif text-3xl italic text-[var(--text-primary)] sm:text-4xl">
            {siteContent.blogsPage.heroItalic}
          </p>
        </div>

        <div className="mx-auto mt-16 grid max-w-4xl grid-cols-1 gap-4 md:grid-cols-2">
          {siteContent.blogsPage.posts.map((post) => (
            <article
              key={post.slug}
              className="flex flex-col justify-between rounded-[26px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--border-hover)]"
            >
              <div>
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">
                  <span>{post.date}</span>
                  <span>{post.readTime}</span>
                </div>
                <h2 className="mt-3 text-xl font-bold leading-snug text-[var(--text-primary)]">
                  {post.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {post.excerpt}
                </p>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                {post.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 font-mono text-[10px] text-zinc-500"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <CTASection />
      <Footer />
    </PageTransition>
  );
}
