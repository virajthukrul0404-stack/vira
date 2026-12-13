import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useLenis } from "@/hooks/useLenis";
import { SideStrips } from "./SideStrips";
import { Navbar } from "./Navbar";
import { ScrollHandle } from "./ScrollHandle";
import { CommandPalette } from "./CommandPalette";

export function Layout({ children }: { children: React.ReactNode }) {
  const [commandOpen, setCommandOpen] = useState(false);
  const location = useLocation();
  useLenis();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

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
      <main className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-10 md:px-16 lg:px-20">
        {children}
      </main>
      <ScrollHandle />
      <CommandPalette open={commandOpen} onClose={() => setCommandOpen(false)} />
    </div>
  );
}
