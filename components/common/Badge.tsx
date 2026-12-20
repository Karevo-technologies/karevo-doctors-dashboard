import type { ReactNode } from "react";
import { Badge as ShadcnBadge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type BadgeVariant = "pending" | "approved" | "declined" | "viewed" | "neutral";

export const BADGE_VARIANT_CLASSES: Record<BadgeVariant, string> = {
  pending: "bg-warning-soft text-warning",
  approved: "bg-success-soft text-success",
  declined: "bg-danger-soft text-danger",
  viewed: "bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300",
  neutral: "bg-muted text-muted-foreground",
};

interface BadgeProps {
  label: string;
  variant: BadgeVariant;
  icon?: ReactNode;
}

// A small coloured pill built on the shadcn Badge, used for statuses and verification state
export function Badge({ label, variant, icon }: BadgeProps) {
  return (
    <ShadcnBadge
      variant="outline"
      className={cn("h-auto max-w-full gap-1 border-transparent px-2.5 py-0.5 text-11 font-semibold whitespace-normal", BADGE_VARIANT_CLASSES[variant])}
    >
      {icon}
      {label}
    </ShadcnBadge>
  );
}
