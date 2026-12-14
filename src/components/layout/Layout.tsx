import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLenis } from "@/hooks/useLenis";
import { SideStrips } from "./SideStrips";
import { Navbar } from "./Navbar";
import { ScrollHandle } from "./ScrollHandle";
import { CommandPalette } from "./CommandPalette";

const routeTitles: Record<string, string> = {
  "/": "Viraj Thukrul — Full-Stack & AI Developer",
  "/about": "About | Viraj Thukrul",
  "/projects": "Work | Viraj Thukrul",
  "/blogs": "Blogs | Viraj Thukrul",
  "/uses": "Uses | Viraj Thukrul",
  "/guestbook": "Guestbook | Viraj Thukrul",
  "/links": "Links | Viraj Thukrul",
  "/book-call": "Book a Call | Viraj Thukrul",
  "/contact": "Contact | Viraj Thukrul",
  "/privacy": "Privacy Policy | Viraj Thukrul",
  "/terms": "Terms & Conditions | Viraj Thukrul",
};

export function Layout({ children }: { children: React.ReactNode }) {
  const [commandOpen, setCommandOpen] = useState(false);
  const location = useLocation();
  useLenis();

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = routeTitles[location.pathname] ?? "Viraj Thukrul";
    const rafId = requestAnimationFrame(() => ScrollTrigger.refresh());
    const timerId = window.setTimeout(() => ScrollTrigger.refresh(), 420);
    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
    };
  }, [location.pathname]);

  useEffect(() => {
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);
    return () => window.removeEventListener("load", onLoad);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="relative min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <SideStrips />
      <Navbar onOpenCommand={() => setCommandOpen(true)} />
      <main className="relative z-10 mx-auto max-w-[1320px] px-4 sm:px-10 md:px-16 lg:px-20">
        {children}
      </main>
      <ScrollHandle />
      <CommandPalette open={commandOpen} onClose={() => setCommandOpen(false)} />
    </div>
  );
}
