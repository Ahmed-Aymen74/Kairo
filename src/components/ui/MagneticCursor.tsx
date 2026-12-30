"use client";

import { useEffect, useState } from "react";

export function MagneticCursor() {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [active, setActive] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;

    const onMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      setVisible(true);
      const target = e.target as HTMLElement | null;
      const interactive = Boolean(
        target?.closest("a, button, [role='button'], input, select")
      );
      setActive(interactive);
    };
    const onLeave = () => setVisible(false);

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[150] hidden md:block mix-blend-difference transition-transform duration-150 ease-out"
      style={{
        transform: `translate3d(${pos.x - (active ? 18 : 6)}px, ${pos.y - (active ? 18 : 6)}px, 0)`,
      }}
    >
      <div
        className={`rounded-full transition-all duration-150 ${
          active
            ? "h-9 w-9 border border-ivory bg-accent/80"
            : "h-3 w-3 bg-ivory"
        }`}
      />
    </div>
  );
}
