import type { ReactNode } from "react";

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  message: string;
  action?: ReactNode;
}

// A consistent empty state used whenever a page has no data to show
export function EmptyState({ icon, title, message, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <div className="mb-3 flex size-16 items-center justify-center rounded-full bg-muted text-brand-700 dark:text-brand-300 [&_svg]:size-7">
        {icon}
      </div>
      <h3 className="mb-1.5 text-18 font-bold text-ink">{title}</h3>
      <p className="max-w-sm text-14 text-ink-soft">{message}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
