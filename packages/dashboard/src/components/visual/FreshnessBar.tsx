import { Progress, type ProgressTone } from "@nocoo/basalt/components/progress";

import {
  type DataStatus,
  freshnessRatio,
  type StatusTone,
  statusTone,
  toneClasses,
} from "../../lib/visual";

const PROGRESS_TONES: Record<StatusTone, ProgressTone> = {
  success: "success",
  warning: "warning",
  destructive: "danger",
  muted: "default",
};

export function FreshnessBar({
  ageDays,
  status,
  className,
}: {
  ageDays: number | null;
  status: DataStatus;
  className?: string;
}) {
  const statusKey = statusTone(status);
  const tone = toneClasses(statusKey);
  const value = Math.round(freshnessRatio(ageDays) * 100);

  return (
    <div
      className={
        className
          ? `flex items-center gap-basalt-space-lg ${className}`
          : "flex items-center gap-basalt-space-lg"
      }
    >
      <Progress
        value={value}
        size="sm"
        tone={PROGRESS_TONES[statusKey]}
        aria-label="数据新鲜度"
        className="flex-1"
      />
      <span className={`font-mono text-basalt-xs tabular-nums ${tone.text}`}>
        {ageDays === null ? "—" : `${ageDays}d`}
      </span>
    </div>
  );
}
