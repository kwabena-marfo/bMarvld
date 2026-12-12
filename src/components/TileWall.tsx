"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const GAP = 4; // px, matches gap-1

/**
 * Fills its (absolutely placed) box with small square photo tiles, as many as
 * it takes to cover it at any screen size: it measures itself and adds rows
 * when the box grows. The photos repeat when there are fewer than tiles.
 */
export default function TileWall({ srcs }: { srcs: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const { clientWidth: w, clientHeight: h } = el;
      const min = w < 640 ? 72 : 104; // the grid's minimum tile size (4.5rem, 6.5rem)
      const cols = Math.max(1, Math.floor((w + GAP) / (min + GAP)));
      const size = (w - (cols - 1) * GAP) / cols;
      const rows = Math.ceil((h + GAP) / (size + GAP));
      setCount(cols * rows);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Shift each row's starting photo so repeats don't line up in columns.
  const tiles = Array.from({ length: count }, (_, i) => srcs[(i + Math.floor(i / 11) * 3) % srcs.length]);

  return (
    <div
      ref={ref}
      aria-hidden
      className="absolute inset-0 -z-10 grid auto-rows-min grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-1 overflow-hidden opacity-35 sm:grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))] in-[.light]:opacity-30"
    >
      {tiles.map((src, i) => (
        <div key={i} className="relative aspect-square bg-ink-soft">
          <Image src={src} alt="" fill sizes="112px" className="object-cover" />
        </div>
      ))}
    </div>
  );
}
