import { TimeGridClock } from "@/components/time-grid-clock";

export function TimeGridCard({
  incomingPhoto, onSwapEnd,
}: {
  incomingPhoto?: string;
  onSwapEnd?: () => void;
}) {
  return (
    // eslint-disable-next-line @next/next/no-html-link-for-pages -- Preserve document navigation for the offline service worker.
    <a
      className="cell time-grid-card"
      data-time-card="time"
      data-time-grid-swap={incomingPhoto ? "" : undefined}
      href="/"
      aria-description="Return to the home page"
      onAnimationEnd={(event) => {
        if (event.animationName === "image-crossfade-out") onSwapEnd?.();
      }}
    >
      {incomingPhoto && (
        <span className="time-grid-swap-photo" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element -- Reuse the preview already loaded by the grid. */}
          <img src={incomingPhoto} alt="" />
        </span>
      )}
      <TimeGridCardFace />
    </a>
  );
}

export function TimeGridCardFace() {
  return (
    <span className="time-grid-card-surface" data-card-face="time">
      <TimeGridClock />
    </span>
  );
}
