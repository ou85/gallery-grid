import Link from "next/link";
import { Clock, DayOfWeek } from "@/components/clock";
import { GalleryGrid } from "@/components/gallery-grid";
import { getGalleryImages } from "@/lib/gallery-assets";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const images = await getGalleryImages();

  return (
    <>
      <div className="clockpage">
        <Link id="clock" href="/small-grid" prefetch={false}>
          <Clock />
        </Link>
        <span id="dayOfWeek">
          <DayOfWeek />
        </span>
      </div>
      <GalleryGrid images={images} size={9} twoColumnSize={8} refreshMs={30_000} />
    </>
  );
}
