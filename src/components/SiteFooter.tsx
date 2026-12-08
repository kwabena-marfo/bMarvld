import Logo from "./Logo";
import { social } from "@/data/social";

const links = [
  { href: social.instagram, label: "Instagram" },
  { href: social.tiktok, label: "TikTok" },
  { href: social.whatsapp, label: "WhatsApp" },
];

export default function SiteFooter() {
  return (
    <footer className="border-t border-cream/10 px-4 py-12 text-center sm:px-6">
      <Logo tagline className="text-3xl" />
      <p className="mt-8 text-xs tracking-[0.2em] text-cream-dim uppercase">
        Accra, Ghana
        {links.map((l) => (
          <span key={l.label}>
            {" · "}
            <a href={l.href} target="_blank" rel="noopener noreferrer" className="hover:text-gold">
              {l.label}
            </a>
          </span>
        ))}
      </p>
      <p className="mt-2 text-xs text-cream-dim/60">© B.Marvld Photography</p>
    </footer>
  );
}
