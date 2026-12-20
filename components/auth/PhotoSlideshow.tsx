"use client";

import { useEffect, useState } from "react";
import Image, { type StaticImageData } from "next/image";
import bloodPressure from "@/assets/welcome/blood-pressure.webp";
import friends from "@/assets/welcome/friends.webp";
import phoneSmile from "@/assets/welcome/phone-smile.webp";
import womanSmile from "@/assets/welcome/woman-smile.webp";
import { cn } from "@/lib/utils";

/**
 * In slideshow order. Unsplash License; credits in assets/welcome/CREDITS.md.
 * `position` is the CSS object-position that keeps faces in frame when a
 * narrow or wide screen crops the 4:5 photo.
 */
const PHOTOS: { src: StaticImageData; position: string }[] = [
  { src: bloodPressure, position: "62% 35%" },
  { src: womanSmile, position: "50% 35%" },
  { src: phoneSmile, position: "55% 30%" },
  { src: friends, position: "50% 30%" },
];

const INTERVAL_MS = 5000;

/**
 * Full-bleed photos that cross-fade every few seconds while the visible one
 * slowly zooms out. Decorative only. Fills its parent, so give it a position
 * (e.g. "absolute inset-0"). With reduced motion it shows the first photo, still.
 */
export function PhotoSlideshow({ className }: { className?: string }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setActive((i) => (i + 1) % PHOTOS.length), INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div aria-hidden className={cn("overflow-hidden bg-brand-950", className)}>
      {PHOTOS.map((photo, i) => (
        <Image
          key={photo.src.src}
          src={photo.src}
          alt=""
          fill
          sizes="(min-width: 1024px) 50vw, 100vw"
          draggable={false}
          loading={i === 0 ? "eager" : "lazy"}
          fetchPriority={i === 0 ? "high" : "low"}
          className={cn(
            "object-cover ease-out select-none motion-reduce:transform-none",
            i === active ? "scale-100 opacity-100" : "scale-[1.06] opacity-0",
          )}
          style={{
            objectPosition: photo.position,
            // Fade quickly; zoom slowly, for as long as the photo is on screen.
            transitionProperty: "opacity, transform, scale",
            transitionDuration: `1200ms, ${INTERVAL_MS + 1200}ms, ${INTERVAL_MS + 1200}ms`,
          }}
        />
      ))}
    </div>
  );
}
