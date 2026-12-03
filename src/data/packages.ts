// Packages live in MongoDB and are managed from /admin/packages. These are
// only the starting set, inserted the first time the collection is empty.
// A package as stored and edited in admin; `price` here is the full price.
export type PackageDetails = {
  name: string;
  price: number; // GHS
  depositPercent: number; // 1–100: share of the price paid upfront to book
  duration: string;
  features: string[];
  active: boolean; // shown on the site and bookable
  discountPercent?: number | null; // e.g. 10 for 10% off; null for no discount
  discountEndsOn?: string | null; // last day of the discount ("YYYY-MM-DD"); null: runs until removed
};

// A package as the site and bookings see it: `price` is what's charged today,
// with any running discount taken off; `fullPrice` is the price before it.
export type Package = Omit<PackageDetails, "discountPercent" | "discountEndsOn"> & {
  id: string;
  fullPrice: number;
  discountPercent: number | null;
  discountEndsOn: string | null;
};

// Ghana is on UTC all year, so UTC's date is the date in Accra.
export const todayInGhana = () => new Date().toISOString().slice(0, 10);

/** A discount runs from when it's set until the end of its last day (if it has one). */
export function discountRunning(
  d: Pick<PackageDetails, "discountPercent" | "discountEndsOn">,
  today = todayInGhana()
) {
  return !!d.discountPercent && (!d.discountEndsOn || today <= d.discountEndsOn);
}

/** The price with the discount taken off, to the nearest cedi. */
export function discountedPrice(fullPrice: number, percent: number) {
  return Math.round((fullPrice * (100 - percent)) / 100);
}

/** True while the package is cheaper than usual. */
export const onSale = (pkg: Pick<Package, "price" | "fullPrice">) => pkg.price < pkg.fullPrice;

export const defaultPackages: PackageDetails[] = [
  {
    name: "Portrait",
    price: 800,
    depositPercent: 50,
    duration: "1 hour",
    features: ["1 location", "2 outfit changes", "15 edited photos", "Online gallery"],
    active: true,
  },
  {
    name: "Lifestyle & Couples",
    price: 1500,
    depositPercent: 50,
    duration: "2 hours",
    features: ["Up to 2 locations", "Unlimited outfits", "35 edited photos", "Online gallery"],
    active: true,
  },
  {
    name: "Events",
    price: 3000,
    depositPercent: 50,
    duration: "Up to 5 hours",
    features: ["Birthdays, launches, parties", "150+ edited photos", "Sneak peeks in 48h", "Online gallery"],
    active: true,
  },
  {
    name: "Weddings",
    price: 7500,
    depositPercent: 50,
    duration: "Full day",
    features: ["Pre-wedding shoot", "Ceremony & reception", "400+ edited photos", "Printed photobook"],
    active: true,
  },
];

export function depositFor(pkg: Pick<Package, "price" | "depositPercent">) {
  return Math.round(pkg.price * pkg.depositPercent) / 100;
}

export function formatCedis(amount: number) {
  return `GH₵ ${amount.toLocaleString("en-GH", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}
