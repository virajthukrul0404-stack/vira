import { useEffect, useState } from "react";

export function ScrollHandle() {
  const [atBottom, setAtBottom] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const scrolled = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setAtBottom(max > 100 && scrolled > max * 0.75);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleClick = () => {
    const lenis = (window as Window & { __lenis?: { scrollTo: (t: number) => void } }).__lenis;
    if (atBottom) {
      if (lenis) {
        lenis.scrollTo(0);
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } else {
      const target = window.scrollY + window.innerHeight * 0.85;
      if (lenis) {
        lenis.scrollTo(target);
      } else {
        window.scrollBy({ top: window.innerHeight * 0.85, behavior: "smooth" });
      }
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={atBottom ? "Scroll back to top" : "Scroll down"}
      className="fixed bottom-4 left-1/2 z-40 -translate-x-1/2 rounded-full border border-[var(--border-subtle)] bg-[var(--nav-bg)] px-4 py-1.5 backdrop-blur-md transition-all duration-300 hover:scale-105 hover:border-[var(--border-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
    >
      <span className="block h-1 w-6 rounded-full bg-zinc-400/70 dark:bg-zinc-500/80" />
    </button>
  );
}
