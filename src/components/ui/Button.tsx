import type { ComponentProps } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const variants = {
  primary:
    "bg-brand-500 text-white font-semibold hover:bg-brand-400 active:scale-[0.97] focus-visible:outline-brand-400",
  secondary:
    "bg-surface-raised text-ink border border-white/10 hover:bg-white/[0.08] active:scale-[0.97] focus-visible:outline-white",
  ghost:
    "text-ink-muted hover:bg-white/[0.07] hover:text-ink active:scale-[0.97] focus-visible:outline-white",
  danger:
    "bg-red-500/12 text-red-400 border border-red-500/25 hover:bg-red-500/20 active:scale-[0.97] focus-visible:outline-red-400",
} as const;

const sizes = {
  sm: "h-9 gap-1.5 px-3.5 text-sm rounded-lg",
  md: "h-11 gap-2 px-4 text-sm rounded-xl",
  lg: "h-13 gap-2 px-5 text-base rounded-2xl",
  icon: "size-11 justify-center p-0 rounded-xl",
} as const;

type ButtonProps = ComponentProps<"button"> & {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  loading?: boolean;
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  className,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        "inline-flex shrink-0 items-center justify-center font-medium",
        "transition-all duration-150 select-none cursor-pointer",
        "focus-visible:outline-2 focus-visible:outline-offset-2",
        "disabled:pointer-events-none disabled:opacity-40",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
