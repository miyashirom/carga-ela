import type { ReactNode } from "react";

type EmptyStateProps = {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
};

export function EmptyState({
  icon,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/12 px-6 py-12 text-center">
      <div className="mb-3 text-ink-muted">{icon}</div>
      <h3 className="text-base font-semibold tracking-tight text-ink">
        {title}
      </h3>
      <p className="mt-1 max-w-[26ch] text-sm leading-relaxed text-ink-muted">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
