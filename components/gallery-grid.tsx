"use client";

import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { GalleryRotation } from "@/components/image-deck";
import { ImageCrossfade } from "@/components/image-crossfade";
import { TimeGridCard, TimeGridCardFace } from "@/components/time-grid-card";
import { createTimeGridCells, moveTimeCard } from "@/components/time-grid-layout";
import type { TimeGridCell } from "@/components/time-grid-layout";
import type { GalleryImage } from "@/lib/gallery-assets";
import { galleryThumbnailSrcSet, galleryThumbnailUrl } from "@/lib/cloudinary-image-url";

// Match the column counts, container widths, and gaps in globals.css.
const wideGridImageSizes = "(max-width: 1200px) min(300px, calc((100vw - 44px) / 3)), (max-width: 1254px) calc((100vw - 54px) / 4), 300px";
const cloudGridImageSizes = "(max-width: 600px) min(580px, calc(100vw - 24px)), (max-width: 900px) min(300px, calc((100vw - 34px) / 2)), " + wideGridImageSizes;
const timeGridImageSizes = "(max-width: 360px) calc(100vw - 24px), (max-width: 800px) min(300px, calc((100vw - 34px) / 2)), " + wideGridImageSizes;
const mainGridImageSizes = "(max-width: 360px) calc(100vw - 24px), (max-width: 640px) calc((100vw - 34px) / 2), (max-width: 944px) calc((100vw - 44px) / 3), 300px";

type Props = {
  images: GalleryImage[];
  size: number;
  twoColumnSize?: number;
  refreshMs: number;
  thumbnail?: boolean;
  timeCard?: boolean;
};

type CardSwap = { photoSlot: number; nextCells: TimeGridCell[] };

export function GalleryGrid({ images, size, twoColumnSize, refreshMs, thumbnail = false, timeCard = false }: Props) {
  const rotation = useRef<GalleryRotation | null>(null);
  const [{ frames, pending }, setSnapshot] = useState<ReturnType<GalleryRotation["snapshot"]>>({
    frames: [],
    pending: undefined,
  });
  const [timeGrid, setTimeGrid] = useState<{
    cells: TimeGridCell[];
    swap?: CardSwap;
  }>({
    cells: ["time"],
  });

  const onSettled = useMemo(() => {
    if (!pending) return undefined;
    return (displayed: boolean) => {
      const current = rotation.current;
      if (current?.settle(pending, displayed, performance.now())) {
        setSnapshot(current.snapshot());
      }
    };
  }, [pending]);

  useEffect(() => {
    // Match the two-column range of the home grid in globals.css.
    const twoColumns = twoColumnSize === undefined
      ? undefined
      : window.matchMedia("(360px < width <= 640px)");

    const current = new GalleryRotation(images);
    rotation.current = current;
    const updateGrid = () => {
      const count = twoColumns?.matches ? twoColumnSize ?? size : size;
      current.resize(Math.min(count, images.length), performance.now());
      const snapshot = current.snapshot();
      setSnapshot(snapshot);
      if (timeCard) setTimeGrid({ cells: createTimeGridCells(snapshot.frames.length) });
    };

    console.log(`Images in rotation: ${images.length}`);
    updateGrid();
    twoColumns?.addEventListener("change", updateGrid);
    return () => {
      twoColumns?.removeEventListener("change", updateGrid);
      rotation.current = null;
    };
  }, [images, size, twoColumnSize, timeCard]);

  const finishCardSwap = useCallback((swap: CardSwap) => {
    setTimeGrid((grid) => grid.swap === swap ? { cells: swap.nextCells } : grid);
  }, []);

  const swap = timeGrid.swap;
  useEffect(() => {
    if (!swap) return;
    // Finish the swap even if the browser cancels the outgoing animation.
    const timer = window.setTimeout(() => finishCardSwap(swap), 850);
    return () => window.clearTimeout(timer);
  }, [swap, finishCardSwap]);

  const tick = useEffectEvent(() => {
    if (document.hidden || document.querySelector("dialog.image-lightbox[open]")) return;
    const current = rotation.current;
    if (!current || swap) return;
    if (timeCard) {
      const { frames, pending } = current.snapshot();
      if (pending) return;
      if (frames.length && Math.random() < 0.2) {
        const destination = Math.random();
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        setTimeGrid((grid) => {
          if (grid.swap) return grid;
          const nextCells = moveTimeCard(grid.cells, destination);
          const photoSlot = grid.cells[nextCells.indexOf("time")];
          if (typeof photoSlot !== "number") return grid;
          if (reducedMotion) return { cells: nextCells };
          return { cells: grid.cells, swap: { photoSlot, nextCells } };
        });
        return;
      }
    }
    if (current.advance(performance.now())) setSnapshot(current.snapshot());
  });

  useEffect(() => {
    const timer = window.setInterval(() => tick(), refreshMs);
    return () => window.clearInterval(timer);
  }, [refreshMs]);

  const sizes = timeCard ? timeGridImageSizes : thumbnail ? cloudGridImageSizes : mainGridImageSizes;
  const photoSource = (image: GalleryImage) => {
    const srcSet = sizes ? galleryThumbnailSrcSet(image.originalUrl) : undefined;
    return {
      src: srcSet ? galleryThumbnailUrl(image.originalUrl, { quality: "auto:best" }) : image.thumbnailUrl,
      srcSet,
      sizes,
    };
  };
  const swapPhoto = swap ? frames[swap.photoSlot] : undefined;

  const renderPhoto = (index: number) => {
    const image = frames[index];
    if (!image) return null;
    return (
      <ImageCrossfade
        key={index}
        className="cell image-crossfade"
        {...photoSource(image)}
        href={image.originalUrl}
        alt="Gallery image"
        galleryModal
        onSettled={pending?.index === index ? onSettled : undefined}
        swapOverlay={swap?.photoSlot === index ? (
          <span className="time-grid-swap-card" aria-hidden="true">
            <TimeGridCardFace />
          </span>
        ) : undefined}
      />
    );
  };

  return (
    <div id="photo-grid" className={thumbnail ? "cloud-grid" : ""}>
      {timeCard
        ? timeGrid.cells.map((cell) => typeof cell === "number" ? renderPhoto(cell) : (
          <TimeGridCard
            key={cell}
            incomingPhoto={swapPhoto ? photoSource(swapPhoto) : undefined}
            onSwapEnd={swap ? () => finishCardSwap(swap) : undefined}
          />
        ))
        : frames.map((_, index) => renderPhoto(index))}
    </div>
  );
}
