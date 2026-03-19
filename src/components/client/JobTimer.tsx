"use client";

import { useState, useEffect } from "react";

export function JobTimer({ startTime }: { startTime: Date }) {
  const [elapsed, setElapsed] = useState("00:00:00");

  useEffect(() => {
    const updateTime = () => {
      const diff = Date.now() - new Date(startTime).getTime();
      const hours = Math.floor(diff / 3600000);
      const minutes = Math.floor((diff % 3600000) / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);
      setElapsed(
        `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [startTime]);

  return (
    <span className="font-mono font-bold tracking-widest text-[inherit] tabular-nums transition-all duration-300">
      {elapsed}
    </span>
  );
}
