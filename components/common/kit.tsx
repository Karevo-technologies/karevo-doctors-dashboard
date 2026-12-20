/*
 * Page building blocks shared with the users app (src/dashboard/_components/kit.tsx
 * there), so both products look like one brand:
 * - brand purple only on things you can press;
 * - other colours only carry meaning (success = active/approved, warning =
 *   waiting, danger = declined/destructive);
 * - calm panels (28px radius, hairline border) holding divided rows.
 */
import type { ReactNode } from "react";
import Link from "next/link";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Large left-aligned page title with a one-line reason under it. */
export function PageIntro({ title, description, children }: { title: ReactNode; description?: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-[26px] leading-tight font-bold tracking-tight break-words text-ink sm:text-32">{title}</h1>
        {description && <p className="mt-1.5 max-w-xl text-15 text-ink-soft">{description}</p>}
      </div>
      {children && <div className="flex shrink-0 flex-wrap gap-2">{children}</div>}
    </div>
  );
}

const BACK_CLASS =
  "flex size-11 shrink-0 items-center justify-center rounded-full bg-card text-ink shadow-[0_4px_16px_-6px_rgba(21,18,43,0.18)] transition-colors hover:bg-muted";

/** 44px elevated circle; the one way back on a sub-page or a form step. */
export function BackButton({ onClick, href, label = "Back" }: { label?: string } & ({ onClick: () => void; href?: never } | { href: string; onClick?: never })) {
  const icon = <HugeiconsIcon icon={ArrowLeft01Icon} size={20} strokeWidth={1.75} />;
  return href ? (
    <Link href={href} aria-label={label} className={BACK_CLASS}>
      {icon}
    </Link>
  ) : (
    <button type="button" onClick={onClick} aria-label={label} className={BACK_CLASS}>
      {icon}
    </button>
  );
}

export function Panel({
  title,
  description,
  seeAllHref,
  children,
  className,
  bodyClassName = "divide-y divide-cloud",
}: {
  title?: ReactNode;
  description?: ReactNode;
  seeAllHref?: string;
  children: ReactNode;
  className?: string;
  /** Defaults to divided rows; pass e.g. "space-y-4 py-4" for free content. */
  bodyClassName?: string;
}) {
  return (
    <section className={cn("rounded-[28px] border border-cloud bg-card px-5 pb-2 sm:px-6", title || seeAllHref ? "pt-5" : "pt-2", className)}>
      {(title || seeAllHref) && (
        <div className="mb-1 flex items-start justify-between gap-3">
          <div className="min-w-0">
            {title && <h2 className="text-18 font-bold tracking-tight text-ink">{title}</h2>}
            {description && <p className="mt-0.5 text-13 text-ink-soft">{description}</p>}
          </div>
          {seeAllHref && (
            <Link href={seeAllHref} className={buttonVariants({ variant: "secondary", size: "sm" })}>
              See all
            </Link>
          )}
        </div>
      )}
      <div className={bodyClassName}>{children}</div>
    </section>
  );
}

export type Tone = "neutral" | "brand" | "success" | "warning" | "danger";

const AVATAR_TONE: Record<Tone, string> = {
  neutral: "bg-muted text-ink-soft",
  brand: "bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
};

/** First letters of the first and last name, without a title such as "Dr". */
export function initials(name: string) {
  const words = name.replace(/^(Dr|Mrs|Mr|Ms|Miss|Prof|Nurse)\.?\s+/i, "").split(/\s+/).filter(Boolean);
  const last = words.length > 1 ? words[words.length - 1][0] : "";
  return ((words[0]?.[0] ?? "") + last).toUpperCase();
}

/** 44px circle holding an icon or someone's initials. */
export function Avatar({ icon, name, tone = "neutral", className }: { icon?: IconSvgElement; name?: string; tone?: Tone; className?: string }) {
  return (
    <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-full", AVATAR_TONE[tone], className)}>
      {icon ? <HugeiconsIcon icon={icon} size={20} strokeWidth={1.75} /> : <span className="font-heading text-15 font-bold">{initials(name ?? "")}</span>}
    </span>
  );
}

/** One divided row: avatar, title over detail, trailing slot on the right. */
export function ListRow({
  avatar,
  title,
  detail,
  meta,
  trailing,
  href,
}: {
  avatar?: ReactNode;
  title: ReactNode;
  detail?: ReactNode;
  /** Third line, e.g. a date. */
  meta?: ReactNode;
  trailing?: ReactNode;
  href?: string;
}) {
  const body = (
    <>
      {avatar}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-15 font-medium text-ink">{title}</span>
        {detail && <span className="block truncate text-13 text-ink-soft">{detail}</span>}
        {meta && <span className="mt-0.5 block truncate text-12 text-ink-soft tabular-nums">{meta}</span>}
      </span>
      {trailing && <span className="flex shrink-0 items-center gap-2">{trailing}</span>}
    </>
  );
  const base = "flex w-full items-center gap-4 py-3.5 text-left";
  return href ? (
    <Link href={href} className={cn(base, "transition-opacity hover:opacity-80")}>
      {body}
    </Link>
  ) : (
    <div className={base}>{body}</div>
  );
}

/** Label on the left, figure on the right. A tone puts the figure in a soft pill. */
export function SummaryRow({ label, value, tone }: { label: string; value: ReactNode; tone?: "success" | "warning" }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <span className="text-15 text-ink-soft">{label}</span>
      <span className={cn("font-heading text-18 font-bold text-ink tabular-nums", tone && cn("rounded-full px-2.5 py-0.5", AVATAR_TONE[tone]))}>
        {value}
      </span>
    </div>
  );
}

/** 48px brand circle with a short label under it. */
export function ActionCircle({ label, icon, onClick, href }: { label: string; icon: IconSvgElement; onClick?: () => void; href?: string }) {
  const className = "group flex flex-col items-center gap-3 rounded-2xl py-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/50";
  const body = (
    <>
      <span className="flex size-12 items-center justify-center rounded-full bg-brand-600 text-white transition-transform group-hover:bg-brand-700 group-active:scale-95 dark:bg-brand-500 dark:group-hover:bg-brand-400">
        <HugeiconsIcon icon={icon} size={22} strokeWidth={1.75} />
      </span>
      <span className="text-14 font-semibold text-brand-700 dark:text-brand-300">{label}</span>
    </>
  );
  return href ? (
    <Link href={href} className={className}>
      {body}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={className}>
      {body}
    </button>
  );
}

/** Pill tabs on a sunken track. Scrolls sideways when a phone is too narrow for it. */
export function Segmented<T extends string>({ value, onChange, options, label }: { value: T; onChange: (value: T) => void; options: { value: T; label: ReactNode }[]; label: string }) {
  return (
    <div className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none]">
      <div role="group" aria-label={label} className="inline-flex rounded-full bg-muted p-1">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={o.value === value}
            onClick={() => onChange(o.value)}
            className={cn(
              "inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-13 font-semibold whitespace-nowrap transition-colors",
              o.value === value ? "bg-card text-ink shadow-sm" : "text-ink-soft hover:text-ink",
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Something went wrong, or needs attention, said above the thing it's about. */
export function Alert({ children, tone = "danger" }: { children?: ReactNode; tone?: "danger" | "warning" | "brand" }) {
  if (!children) return null;
  return (
    <div role={tone === "danger" ? "alert" : undefined} className={cn("rounded-2xl p-4 text-14 leading-relaxed", AVATAR_TONE[tone])}>
      {children}
    </div>
  );
}
