import Image from "next/image";
import { connection } from "next/server";
import TileWall from "./TileWall";
import { studioBackdrop } from "@/data/gallery";
import { listPhotos } from "@/lib/photos";

// Behind "Book a session": the uploaded gallery as a wall of small squares,
// covering the whole section however tall it gets. Until something's uploaded,
// the studio backdrop stands in.
export default async function BookingBackdrop() {
  await connection();
  const photos = await listPhotos().catch((err) => {
    console.error("Could not load booking backdrop:", err);
    return [];
  });
  if (!photos.length) return <StudioBackdrop />;
  return <TileWall srcs={photos.map((p) => p.src)} />;
}

// A studio set, softly out of focus.
export function StudioBackdrop() {
  return (
    <Image
      src={studioBackdrop.src}
      alt=""
      fill
      sizes="100vw"
      className="-z-10 object-cover object-[center_30%] opacity-30 blur-[3px] in-[.light]:opacity-25"
    />
  );
}
