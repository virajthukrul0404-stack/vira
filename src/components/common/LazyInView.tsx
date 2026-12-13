import React, { createContext, useContext, useEffect, useRef, useState } from "react";

const SceneVisibilityContext = createContext<boolean>(true);

export function useSceneVisible(): boolean {
  return useContext(SceneVisibilityContext);
}

interface LazyInViewProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  rootMargin?: string;
  className?: string;
}

export function LazyInView({
  children,
  fallback = null,
  rootMargin = "200px",
  className = "",
}: LazyInViewProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [hasMounted, setHasMounted] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (typeof IntersectionObserver === "undefined") {
      setHasMounted(true);
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const intersecting = Boolean(entries[0]?.isIntersecting);
        setIsVisible(intersecting);
        if (intersecting) {
          setHasMounted(true);
        }
      },
      { rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin]);

  return (
    <div ref={ref} className={className}>
      <SceneVisibilityContext.Provider value={isVisible}>
        {hasMounted ? children : fallback}
      </SceneVisibilityContext.Provider>
    </div>
  );
}
