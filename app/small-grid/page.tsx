import Link from "next/link";
import { Clock, DayOfWeek } from "@/components/clock";
import { SmallGridGallery } from "@/components/small-grid-gallery";

export default function SmallGridPage() {
  return (
    <>
      <div className="clockpage">
        <Link id="clock" href="/cloud-grid" prefetch={false}>
          <Clock />
        </Link>
        <span id="dayOfWeek">
          <DayOfWeek />
        </span>
      </div>
      <SmallGridGallery />
    </>
  );
}
