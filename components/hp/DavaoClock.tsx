"use client";

import { useEffect, useState } from "react";

const clockFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Manila",
  hour: "numeric",
  minute: "2-digit",
});

/** The time in Davao City, kept current. It appears after load, so the static page never shows a stale time. */
export function DavaoClock() {
  const [now, setNow] = useState<{ label: string; iso: string } | null>(null);
  useEffect(() => {
    const tick = () => {
      const date = new Date();
      setNow({ label: clockFormat.format(date), iso: date.toISOString() });
    };
    tick();
    const timer = window.setInterval(tick, 15_000);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <span className="hp-clock">
      Davao City{now && <> · <time dateTime={now.iso}>{now.label}</time></>}
    </span>
  );
}
