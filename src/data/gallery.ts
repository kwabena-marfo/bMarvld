export const photoCategories = ["Portraits", "Fashion", "Kids", "Graduation", "Branding"] as const;

export type Shot = {
  id?: string;
  src: string;
  alt: string;
  category: (typeof photoCategories)[number];
  width: number;
  height: number;
};

// The hero pairs two portraits either side of the logo.
// The alt text is read by search engines and screen readers.
export const heroLeft = {
  src: "/gallery/bm-hero-man-4.jpg",
  alt: "Smiling man in a striped brown and gold smock, studio portrait by B.Marvld in Accra",
};
export const heroRight = {
  src: "/gallery/bm-hero-lady.jpg",
  alt: "Woman in an olive dress with her arms raised, studio portrait by B.Marvld in Accra",
};

// Blurred behind the booking form: the studio set with white drapes and glowing cream arches.
// Swap for a photo of the empty studio when there is one.
export const studioBackdrop = { src: "/gallery/bm-07.jpg" };