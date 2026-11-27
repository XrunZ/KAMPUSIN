import type { CategoryCode } from "@/lib/api/types";
import { cn } from "@/lib/utils/cn";
import {
  categoryBadgeStyles,
  fallbackCategoryBadge,
} from "@/lib/utils/category-style";

/**
 * KAMPUSIN Design System — Category & Status Badges
 * Harmonized with the Blue Brand Identity & standard student categories.
 */

export function CategoryBadge({
  code,
  label,
  className,
}: {
  code: CategoryCode;
  label: string;
  className?: string;
}) {
  const style = categoryBadgeStyles[code] || fallbackCategoryBadge;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider",
        style,
        className,
      )}
    >
      {label}
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; dot: string; style: string }> = {
    published: {
      label: "TERBIT",
      dot: "bg-blue-600",
      style: "bg-blue-50 text-blue-700 border border-blue-200",
    },
    draft: {
      label: "DRAF",
      dot: "bg-amber-500",
      style: "bg-amber-50 text-amber-700 border border-amber-200",
    },
    archived: {
      label: "ARSIP",
      dot: "bg-slate-400",
      style: "bg-slate-100 text-slate-600 border border-slate-200",
    },
  };
  const item = map[status] ?? {
    label: status.toUpperCase(),
    dot: "bg-slate-400",
    style: "bg-slate-100 text-slate-700 border border-slate-200",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
        item.style,
      )}
    >
      <span className={cn("size-1.5 rounded-full", item.dot)} />
      {item.label}
    </span>
  );
}
