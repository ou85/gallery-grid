import type { Metadata } from "next";
import { GalleryGrid } from "@/components/gallery-grid";
import { getGalleryImages } from "@/lib/gallery-assets";

export const metadata: Metadata = { title: "Time Grid | Gallery" };
export const dynamic = "force-dynamic";

export default async function TimeGridPage() {
  const images = await getGalleryImages();

  return <GalleryGrid images={images} size={11} refreshMs={15_000} timeCard />;
}
