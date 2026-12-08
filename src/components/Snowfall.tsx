"use client";

import { useSyncExternalStore } from "react";
import { isDecember } from "./ChristmasHat";

// A light snowfall over the page in December: mostly small dots, with the odd
// snowflake. It sits under the header, never catches a tap, and stays off for
// visitors who've asked their device for less motion.

const noSubscription = () => () => {};

// Seeded, so the flakes come out the same on every render.
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const next = random(1225);
const flakes = Array.from({ length: 48 }, (_, i) => {
  const glyph = i % 7 === 0; // one in seven is a ❄, the rest are dots
  const duration = 10 + next() * 12; // seconds to fall the height of the screen
  return {
    left: next() * 100, // % across
    size: glyph ? 10 + next() * 6 : 2 + next() * 3, // px
    duration,
    delay: -next() * duration, // already mid-fall when the page opens
    drift: (next() - 0.5) * 60, // px sideways over the fall
    opacity: 0.45 + next() * 0.45,
    glyph,
  };
});

export default function Snowfall() {
  // Read in the browser: the page is prerendered, so the date can't be baked in.
  const festive = useSyncExternalStore(noSubscription, isDecember, () => false);
  if (!festive) return null;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-30 overflow-hidden motion-reduce:hidden">
      {flakes.map((f, i) => (
        <span
          key={i}
          className="snowflake absolute -top-6 leading-none text-white"
          style={
            {
              left: `${f.left}%`,
              opacity: f.opacity,
              animationDuration: `${f.duration}s`,
              animationDelay: `${f.delay}s`,
              "--drift": `${f.drift}px`,
              ...(f.glyph
                ? { fontSize: f.size }
                : { width: f.size, height: f.size, borderRadius: "9999px", background: "white" }),
            } as React.CSSProperties & Record<"--drift", string>
          }
        >
          {f.glyph ? "❄" : null}
        </span>
      ))}
    </div>
  );
}
