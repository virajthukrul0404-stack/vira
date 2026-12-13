import { siteContent } from "@/data/content";
import { PageTransition } from "@/components/layout/PageTransition";
import { CTASection } from "@/components/common/CTASection";
import { Footer } from "@/components/layout/Footer";

export function BlogsPage() {
  return (
    <PageTransition>
      <section className="flex min-h-[70svh] flex-col items-center justify-center pt-28 pb-16 sm:pt-36">
        <div className="text-center">
          <div className="overflow-hidden pt-[0.12em] pb-[0.18em] -mt-[0.12em] -mb-[0.18em]">
            <h1 className="font-display text-5xl font-black uppercase leading-[1.05] tracking-[-0.04em] text-[var(--text-primary)] sm:text-7xl md:text-8xl">
              {siteContent.blogsPage.heroTitle}
            </h1>
          </div>
          <div className="mt-4 overflow-hidden pt-[0.12em] pb-[0.18em] -mt-[0.12em] -mb-[0.18em]">
            <p className="text-[10px] font-medium uppercase leading-[1.3] tracking-[0.4em] text-zinc-500 sm:text-xs">
              {siteContent.blogsPage.heroCaps}
            </p>
          </div>
          <div className="mt-2 overflow-hidden px-3 pt-[0.12em] pb-[0.18em] -mt-[0.12em] -mb-[0.18em]">
            <p className="font-serif text-3xl italic leading-[1.2] text-[var(--text-primary)] sm:text-4xl">
              {siteContent.blogsPage.heroItalic}
            </p>
          </div>
        </div>
      </section>

      <CTASection />
      <Footer />
    </PageTransition>
  );
}
