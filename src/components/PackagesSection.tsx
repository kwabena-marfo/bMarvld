import { connection } from "next/server";
import { cache } from "react";
import BookingForm from "./BookingForm";
import ChristmasHat, { isDecember } from "./ChristmasHat";
import { cn } from "@/lib/utils";
import PickPackageButton from "./PickPackageButton";
import { formatCedis, onSale } from "@/data/packages";
import { formatDate } from "@/lib/formatDate";
import { listPackages } from "@/lib/packages";
import { SITE_URL } from "@/lib/siteUrl";

// One database read per request, shared by the packages grid and the booking
// form. Read fresh each visit so price changes from /admin/packages show at once.
const getSitePackages = cache(async () => {
  await connection();
  return listPackages({ activeOnly: true }).catch((err) => {
    console.error("Could not load packages:", err);
    return [];
  });
});

export async function PackagesGrid() {
  const packages = await getSitePackages();

  if (!packages.length) {
    return <p className="text-center text-cream-dim">New packages are on the way. Check back soon.</p>;
  }

  const festive = isDecember(); // read per visit, so the hats come on (and off) by themselves

  // The packages and today's prices in a form search engines read, tied to the
  // business described on the home page.
  const catalogJsonLd = {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: "B.Marvld photography packages",
    url: `${SITE_URL}/#packages`,
    provider: { "@id": `${SITE_URL}/#business` },
    itemListElement: packages.map((p) => ({
      "@type": "Offer",
      price: p.price,
      priceCurrency: "GHS",
      availability: "https://schema.org/InStock",
      url: `${SITE_URL}/#package-${p.id}`,
      ...(onSale(p) && p.discountEndsOn ? { priceValidUntil: p.discountEndsOn } : {}),
      itemOffered: {
        "@type": "Service",
        name: `${p.name} photoshoot`,
        description: [p.duration, ...p.features].join(". "),
        serviceType: "Photography",
        areaServed: { "@type": "City", name: "Accra" },
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(catalogJsonLd).replace(/</g, "\\u003c") }}
      />
      <div className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-4", festive && "gap-y-10 pt-6")}>
        {packages.map((p) => (
          // "View details" in the booking form links here: the card in view gets a gold border.
          <div
            key={p.id}
            id={`package-${p.id}`}
            className="relative flex scroll-mt-28 flex-col border border-cream/15 bg-ink/70 p-6 backdrop-blur-sm transition hover:border-cream/40 target:border-gold target:bg-gold/5 target:shadow-[0_0_0_1px_var(--color-gold)]"
          >
            {festive && <ChristmasHat className="absolute -top-7 -left-4 w-16 -rotate-[18deg]" />}
            <h3 className="font-display text-2xl">{p.name}</h3>
            <p className="mt-1 text-xs tracking-[0.2em] text-cream-dim uppercase">{p.duration}</p>
            {onSale(p) ? (
              <div className="mt-6">
                <p className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="bg-gold px-2 py-0.5 text-xs font-semibold tracking-wider text-ink uppercase">
                    {p.discountPercent}% off
                  </span>
                  <s className="text-cream-dim">{formatCedis(p.fullPrice)}</s>
                </p>
                <p className="mt-1 font-display text-3xl text-gold">{formatCedis(p.price)}</p>
                {p.discountEndsOn && <p className="mt-1 text-xs text-gold/80">Offer ends {formatDate(p.discountEndsOn)}</p>}
              </div>
            ) : (
              <p className="mt-6 font-display text-3xl text-gold">{formatCedis(p.price)}</p>
            )}
            <p className="mt-1 text-xs text-cream-dim">{p.depositPercent}% deposit to book</p>
            <ul className="mt-6 flex-1 space-y-2 text-sm text-cream-dim">
              {p.features.map((f) => (
                <li key={f} className="flex gap-2">
                  <span aria-hidden className="text-gold">•</span>
                  {f}
                </li>
              ))}
            </ul>
            <PickPackageButton packageId={p.id} />
          </div>
        ))}
      </div>
      <p className="mt-8 text-center text-sm text-cream-dim">
        A deposit secures your date. The balance is paid on the day of the shoot.
      </p>
    </>
  );
}

export async function BookingSection() {
  return <BookingForm packages={await getSitePackages()} />;
}

export function SectionSkeleton({ height = "h-64" }: { height?: string }) {
  return <div className={`${height} animate-pulse bg-cream/5`} />;
}
