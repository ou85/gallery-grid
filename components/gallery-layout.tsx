"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { WeatherWidget } from "@/components/weather";

export function GalleryLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const timeGrid = pathname === "/time-grid";
  const layout = pathname === "/" ? "main"
    : pathname === "/small-grid" ? "small-grid"
    : timeGrid || pathname === "/cloud-grid" ? "cloud"
    : pathname === "/list" || pathname === "/gallery" ? "list"
    : undefined;
  const showsWeather = layout !== undefined && layout !== "list";

  return (
    <main className={timeGrid ? "container time-grid-page" : layout ? "container" : undefined} data-layout={layout}>
      <div className={layout === "cloud" ? "cloud-content" : layout === "list" ? "archive-content" : undefined}>
        {children}
        <WeatherWidget active={showsWeather} pathname={pathname} />
      </div>
    </main>
  );
}
