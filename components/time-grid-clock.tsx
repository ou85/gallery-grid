"use client";

import { useSyncExternalStore } from "react";

const minuteMs = 60_000;
const weekdays = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

function subscribeToMinute(onChange: () => void) {
  let timer: number;
  function tick() {
    timer = window.setTimeout(tick, minuteMs - Date.now() % minuteMs);
    onChange();
  }
  tick();
  return () => window.clearTimeout(timer);
}

const getMinute = () => Math.floor(Date.now() / minuteMs);
const pad = (value: number) => String(value).padStart(2, "0");

export function TimeGridClock() {
  const minute = useSyncExternalStore(subscribeToMinute, getMinute, () => null);
  const now = minute === null ? null : new Date(minute * minuteMs);
  const date = now
    ? [now.getFullYear(), pad(now.getMonth() + 1), pad(now.getDate())].join("-")
    : "—";
  const time = now ? [pad(now.getHours()), pad(now.getMinutes())].join(":") : "--:--";

  return (
    <time className="time-grid-clock" dateTime={now ? `${date}T${time}` : undefined}>
      <span className="time-grid-clock-date">{now ? `${date} ${weekdays[now.getDay()]}` : date}</span>
      <span className="time-grid-clock-time">{time}</span>
    </time>
  );
}
