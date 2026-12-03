import Link from "next/link";
import { Clock, DayOfWeek } from "@/components/clock";
import { GalleryGrid } from "@/components/gallery-grid";
import { getGalleryImages } from "@/lib/gallery-assets";

export const dynamic = "force-dynamic";

export default async function CloudGridPage() {
  const images = await getGalleryImages();

  return (
    <>
      <div className="clockpage">
        <Link id="clock" className="cloud-grid-clock" href="/time-grid" prefetch={false}>
          <Clock layout="groups" />
        </Link>
        <Link id="dayOfWeek" href="/list" prefetch={false}>
          <DayOfWeek />
        </Link>
      </div>
      <GalleryGrid images={images} size={12} refreshMs={15_000} thumbnail />
      <div id="error-message" />
    </>
  );
}
