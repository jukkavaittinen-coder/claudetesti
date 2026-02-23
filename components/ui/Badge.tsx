import { clsx } from "clsx";

type BadgeVariant = "default" | "success" | "warning" | "danger" | "info" | "purple";

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

export function Badge({ children, variant = "default", className }: BadgeProps) {
  return (
    <span className={clsx(
      "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
      {
        "bg-stone-100 text-stone-700": variant === "default",
        "bg-green-100 text-green-700": variant === "success",
        "bg-amber-100 text-amber-700": variant === "warning",
        "bg-red-100 text-red-700": variant === "danger",
        "bg-blue-100 text-blue-700": variant === "info",
        "bg-purple-100 text-purple-700": variant === "purple",
      },
      className
    )}>
      {children}
    </span>
  );
}

export function statusBadgeVariant(status: string): BadgeVariant {
  const map: Record<string, BadgeVariant> = {
    active: "success", completed: "success", excellent: "success", good: "success",
    scheduled: "info", planning: "info", in_progress: "warning", on_hold: "warning",
    fair: "warning", overdue: "danger", urgent: "danger", poor: "danger",
    cancelled: "default", viewer: "default", staff: "purple",
    owner: "success", manager: "info",
  };
  return map[status] || "default";
}
