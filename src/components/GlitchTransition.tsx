"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

interface GlitchTransitionProps {
  children: React.ReactNode;
  locale: string;
}

export function GlitchTransition({ children, locale }: GlitchTransitionProps) {
  const pathname = usePathname();
  const [animating, setAnimating] = useState(false);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }

    setAnimating(true);
    const timer = setTimeout(() => setAnimating(false), 360);
    return () => clearTimeout(timer);
  }, [pathname, locale]);

  return (
    <div className={animating ? "page-transition-active will-change-transform" : ""}>
      {children}
    </div>
  );
}