"use client";

import { useState } from "react";
import ClientPhotoTile from "./ClientPhotoTile";
import OrderedColumns from "./OrderedColumns";
import PhotoLightbox from "./PhotoLightbox";
import { Button } from "@/components/ui/button";

type Featured = { id: string; width: number; height: number; thumb: string; full: string };

const STEP = 8;

export default function FeaturedGallery({ photos }: { photos: Featured[] }) {
  const [shown, setShown] = useState(STEP);
  const [open, setOpen] = useState<number | null>(null);
  const visible = photos.slice(0, shown);
  // One photo per row on phones, like the main gallery; up to 4 across on desktop.
  // With only a few photos, fewer, centred columns, so they don't huddle to one side.
  const cols = Math.min(photos.length, 4);

  return (
    <>
      <OrderedColumns
        layout={{ base: 1, sm: 2, lg: 3, xl: 4 }}
        fit
        className="mx-auto"
        // A width that suits the number of columns, so a few photos don't stretch huge.
        style={{ maxWidth: `${cols * 22}rem` }}
      >
        {visible.map((p, i) => (
          <ClientPhotoTile
            key={p.id}
            src={p.thumb}
            width={p.width}
            height={p.height}
            label={`View client favourite ${i + 1}`}
            alt="Client photoshoot by B.Marvld, photographer in Accra, Ghana"
            onOpen={() => setOpen(i)}
          />
        ))}
      </OrderedColumns>
      {shown < photos.length && (
        <div className="mt-10 text-center">
          <Button variant="outline" size="lg" onClick={() => setShown((n) => n + STEP)}>
            Show more
          </Button>
        </div>
      )}
      <PhotoLightbox photos={visible} index={open} onIndex={setOpen} />
    </>
  );
}
