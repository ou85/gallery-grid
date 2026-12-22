import Link from "next/link";
import { TimeGridClock } from "@/components/time-grid-clock";

export function TimeGridCard({
  incomingPhoto, onSwapEnd,
}: {
  incomingPhoto?: { src: string; srcSet?: string; sizes?: string };
  onSwapEnd?: () => void;
}) {
  return (
    <Link
      className="cell time-grid-card"
      data-time-card="time"
      data-time-grid-swap={incomingPhoto ? "" : undefined}
      href="/"
      prefetch={false}
      aria-description="Return to the home page"
      onAnimationEnd={(event) => {
        if (event.animationName === "image-crossfade-out") onSwapEnd?.();
      }}
    >
      {incomingPhoto && (
        <span className="time-grid-swap-photo" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element -- Reuse the preview already loaded by the grid. */}
          <img sizes={incomingPhoto.sizes} srcSet={incomingPhoto.srcSet} src={incomingPhoto.src} alt="" />
        </span>
      )}
      <TimeGridCardFace />
    </Link>
  );
}

export function TimeGridCardFace() {
  return (
    <span className="time-grid-card-surface" data-card-face="time">
      <TimeGridClock />
    </span>
  );
}
