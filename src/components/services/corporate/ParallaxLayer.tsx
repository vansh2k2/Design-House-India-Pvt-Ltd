"use client";

import { useEffect, useRef, type ReactNode } from "react";

/* A section's background photo with depth: as the page scrolls, the photo moves at a slower pace than the content
   in front of it, and it eases out of a slight zoom as the section reaches the middle of the screen, then back in
   as it leaves. The layer runs past the section by a fifth at the top and bottom, so its edges never show. It goes
   inside a section that hides what runs past it. Nothing moves for people who ask for reduced motion. */
const ParallaxLayer = ({ children, strength = 0.16 }: { children: ReactNode; strength?: number }) => {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = layer.current;
    const section = el?.parentElement;
    if (!el || !section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const box = section.getBoundingClientRect();
      const screen = window.innerHeight;
      if (box.bottom < 0 || box.top > screen) return;
      // -1 as the section comes in at the bottom of the screen, 0 in the middle, 1 as it leaves at the top
      const progress = Math.max(-1, Math.min(1, ((screen - box.top) / (screen + box.height)) * 2 - 1));
      el.style.transform = `translate3d(0, ${(progress * strength * box.height).toFixed(1)}px, 0) scale(${(1.04 + Math.abs(progress) * 0.08).toFixed(3)})`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [strength]);

  return (
    <div ref={layer} aria-hidden="true" className="pointer-events-none absolute inset-x-0 -inset-y-[20%] will-change-transform">
      {children}
    </div>
  );
};

export default ParallaxLayer;
