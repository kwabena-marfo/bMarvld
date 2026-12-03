import { cn } from "@/lib/utils";

// Ghana is on UTC all year, so UTC's month is the month in Accra.
export const isDecember = () => new Date().getUTCMonth() === 11;

/** A Santa hat to perch on the corner of a card. Purely decorative. */
export default function ChristmasHat({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 56"
      aria-hidden
      className={cn("pointer-events-none drop-shadow-[0_2px_3px_rgb(0_0_0/0.45)]", className)}
    >
      {/* The red cone, its tip flopping over to the right. */}
      <path d="M10 44 C12 28 22 12 38 10 C48 9 55 14 56 22 C50 18 44 20 44 27 L54 44 Z" fill="#c8102e" />
      <path d="M38 10 C48 9 55 14 56 22 C50 18 44 20 44 27 L41 20 C42 15 40 12 38 10 Z" fill="#9b0c23" />
      {/* Fur trim and bobble. */}
      <rect x="5" y="40" width="54" height="12" rx="6" fill="#f7f4ee" />
      <circle cx="56" cy="22" r="6" fill="#f7f4ee" />
    </svg>
  );
}
