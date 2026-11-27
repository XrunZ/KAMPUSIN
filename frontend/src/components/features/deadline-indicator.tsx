"use client";

import { useEffect, useState } from "react";
import { describeDeadline, formatDate } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

const tones = {
  neutral: "text-muted",
  warning: "text-warning",
  danger: "text-danger",
  done: "text-muted line-through",
};

export function DeadlineIndicator({
  deadline,
  showDate = false,
}: {
  deadline: string | null;
  showDate?: boolean;
}) {
  const [, setTick] = useState(0);

  // Re-calculate dynamically every minute to guarantee continuous real-time sync with system time
  useEffect(() => {
    const timer = setInterval(() => {
      setTick((t) => t + 1);
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  if (!deadline) {
    return <span className="text-xs text-neutral-500">TANPA DEADLINE</span>;
  }
  const state = describeDeadline(deadline);

  return (
    <span className="flex items-center gap-1.5 text-xs">
      <span className={cn("font-bold uppercase tracking-wide", state ? tones[state.tone] : "")}>
        {state?.label}
      </span>
      {showDate ? (
        <span className="text-neutral-500 font-normal">({formatDate(deadline)})</span>
      ) : null}
    </span>
  );
}
