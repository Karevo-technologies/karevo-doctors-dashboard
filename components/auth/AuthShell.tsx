import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { Alert02Icon, ArrowUpRight01Icon, SecurityCheckIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import wordmark from "@/assets/wordmark.png";
import { PhotoSlideshow } from "@/components/auth/PhotoSlideshow";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function Wordmark({ className, invert = false }: { className?: string; invert?: boolean }) {
  return (
    <Image
      src={wordmark}
      alt="Karevo"
      draggable={false}
      loading="eager"
      className={cn("w-auto shrink-0 self-start", invert ? "brightness-0 invert" : "dark:brightness-0 dark:invert", className)}
    />
  );
}

const PROMISE = {
  title: "Patient records, run the secure way.",
  points: [
    "Check a patient in with one scan",
    "Records only move when the patient says yes",
    "Every access is logged, so you can always show who saw what",
  ],
};

/**
 * Sign-in / sign-up frame, matching the users app (src/pages/auth-shell.tsx there).
 *
 * Desktop: two rounded cards on deep purple. The form is on the left, photos with
 * the promise on the right. Both cards are exactly as tall as the window, so the
 * page never scrolls. On laptop-height windows the `short:` classes tighten the
 * form so it fits; only if it still can't does the form scroll inside its card.
 *
 * Mobile: the form only, under the logo. With `hero`, full-screen photos with the
 * hero line over them and the children in a sheet at the bottom.
 *
 * With `art`, for milestones such as "check your email": the illustration takes
 * the photos' place on desktop, and sits above a rounded sheet on mobile.
 */
export function AuthShell({
  children,
  hero,
  promise = PROMISE,
  art,
}: {
  children: ReactNode;
  hero?: { title: ReactNode; subtitle?: ReactNode };
  /** What the desktop photo card says. */
  promise?: { title: string; points: string[] };
  /** Title and text sit under the illustration on desktop only. */
  art?: { image: ReactNode; title: string; text: string; /** Nothing to fill in, so phones have room for a bigger picture. */ large?: boolean };
}) {
  return (
    <main className="min-h-dvh w-full bg-paper text-ink antialiased lg:bg-brand-950">
      <div className="mx-auto grid min-h-dvh max-w-[1680px] lg:grid-cols-2 lg:items-start lg:gap-4 lg:p-4">
        <section
          className={cn(
            "relative flex min-h-dvh min-w-0 flex-col [scrollbar-width:thin] lg:h-[calc(100dvh-2rem)] lg:min-h-0 lg:overflow-y-auto lg:rounded-[28px] lg:bg-paper lg:px-12 lg:py-8 lg:short:py-5",
            hero ? "bg-brand-950" : art ? "bg-brand-100 dark:max-lg:bg-brand-900" : "px-6 py-8 sm:px-10",
          )}
        >
          <Wordmark className="hidden h-10 lg:block short:h-8" />
          {hero && (
            <>
              <PhotoSlideshow className="absolute inset-0 lg:hidden" />
              <div aria-hidden className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/45 to-transparent lg:hidden" />
              <div aria-hidden className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-black/75 via-black/25 to-transparent lg:hidden" />
              <header className="relative px-6 pt-[max(env(safe-area-inset-top),1.5rem)] lg:hidden">
                <Wordmark className="h-9" invert />
              </header>
              <div className="relative mt-auto px-6 pt-10 pb-7 lg:hidden">
                <p className="font-heading text-[34px] leading-[1.08] font-bold tracking-tight text-white">{hero.title}</p>
                {hero.subtitle && <p className="mt-3 max-w-sm text-16 leading-relaxed text-white/85">{hero.subtitle}</p>}
              </div>
            </>
          )}

          {art && (
            <div className="px-6 pt-[max(env(safe-area-inset-top),1.25rem)] pb-5 lg:hidden">
              <div className={cn("mx-auto max-w-sm", art.large ? "h-[clamp(160px,40dvh,360px)]" : "h-[clamp(110px,18dvh,200px)]")}>{art.image}</div>
            </div>
          )}

          <div
            className={cn(
              "mx-auto flex w-full max-w-[420px] flex-col lg:my-auto lg:py-6 lg:short:py-1",
              hero
                ? "relative rounded-t-[28px] bg-paper px-6 pt-6 pb-[max(env(safe-area-inset-bottom),1.5rem)] max-lg:max-w-none lg:rounded-none lg:bg-transparent lg:px-0"
                : art
                  ? "flex-1 rounded-t-[40px] bg-paper px-6 pt-7 pb-[max(env(safe-area-inset-bottom),1.5rem)] max-lg:max-w-none sm:px-10 lg:flex-none lg:rounded-none lg:bg-transparent lg:px-0"
                  : "flex-1 lg:flex-none",
            )}
          >
            {!hero && !art && <Wordmark className="mb-8 h-10 sm:h-11 lg:hidden" />}
            {children}
          </div>

          <a
            href="https://www.karevo.id"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden h-11 shrink-0 items-center gap-2 self-center rounded-full bg-muted px-5 text-14 font-semibold text-ink transition-colors hover:bg-cloud lg:inline-flex short:absolute short:top-4 short:right-12 short:h-10"
          >
            Visit karevo.id
            <HugeiconsIcon icon={ArrowUpRight01Icon} size={18} aria-hidden />
          </a>
        </section>

        {art ? (
          <aside className="hidden h-[calc(100dvh-2rem)] flex-col items-center justify-center overflow-hidden rounded-[28px] bg-brand-100 p-10 text-center text-brand-950 lg:flex dark:bg-brand-900 dark:text-white">
            <div className="h-[min(46dvh,440px)] w-full max-w-[600px]">{art.image}</div>
            <h2 className="mt-8 text-[30px] leading-tight font-bold tracking-tight">{art.title}</h2>
            <p className="mt-3 max-w-sm text-16 leading-relaxed text-brand-950/75 dark:text-white/80">{art.text}</p>
          </aside>
        ) : (
          <aside className="relative hidden h-[calc(100dvh-2rem)] flex-col justify-end overflow-hidden rounded-[28px] bg-brand-950 p-10 text-white lg:flex xl:p-14">
            <PhotoSlideshow className="absolute inset-0" />
            {/* Brand-tinted shade so the words stay readable over every photo. */}
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-brand-800/95 via-brand-900/40 to-brand-950/10" />
            <div className="relative max-w-md">
              <h2 className="text-[40px] leading-[1.1] font-bold tracking-tight">{promise.title}</h2>
              <ul className="mt-8 space-y-4">
                {promise.points.map((point) => (
                  <li key={point} className="flex items-center gap-4 text-16 text-white/90">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/15 backdrop-blur-sm">
                      <HugeiconsIcon icon={Tick02Icon} size={18} strokeWidth={2} aria-hidden />
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
              <p className="mt-10 flex items-center gap-2 text-14 text-white/75">
                <HugeiconsIcon icon={SecurityCheckIcon} size={18} aria-hidden />
                Encrypted and private. Every organisation is checked.
              </p>
            </div>
          </aside>
        )}
      </div>
    </main>
  );
}

/** Large question-style title with the reason for asking under it. */
export function AuthTitle({ title, reason }: { title: ReactNode; reason?: ReactNode }) {
  return (
    <header className="mb-8 short:mb-4">
      <h1 className="text-32 leading-[1.15] font-bold tracking-tight text-ink short:text-[28px]">{title}</h1>
      {reason && <p className="mt-3 text-16 leading-relaxed break-words text-ink-soft short:mt-2 short:text-15">{reason}</p>}
    </header>
  );
}

/** Field label sitting above a sunken input. */
export function FieldLabel({ htmlFor, children }: { htmlFor: string; children: ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="mb-2 block text-13 font-medium text-ink-soft short:mb-1.5">
      {children}
    </label>
  );
}

export function FieldError({ children }: { children?: ReactNode }) {
  if (!children) return null;
  return (
    <p role="alert" className="mt-2 text-13 text-danger">
      {children}
    </p>
  );
}

export function FormAlert({ children }: { children?: ReactNode }) {
  if (!children) return null;
  return (
    <div role="alert" className="mb-5 flex items-start gap-3 rounded-2xl bg-danger-soft p-4 text-danger short:mb-3 short:p-3">
      <HugeiconsIcon icon={Alert02Icon} size={20} className="mt-0.5 shrink-0" aria-hidden />
      <p className="text-14 leading-5">{children}</p>
    </div>
  );
}

/** A link that looks like the large auth buttons. */
export function PillLink({ href, variant = "secondary", children }: { href: string; variant?: "default" | "secondary"; children: ReactNode }) {
  return (
    <Link href={href} className={cn(buttonVariants({ variant, size: "lg" }), "w-full short:h-11")}>
      {children}
    </Link>
  );
}

/** The buttons that end an auth form: at the bottom of a phone screen, under the fields on desktop. */
export function AuthActions({ children }: { children: ReactNode }) {
  return (
    <div className="mt-auto space-y-3 pt-10 lg:mt-10 lg:pt-0 short:space-y-2 lg:short:mt-5 short:[&>*]:h-11 [&>button]:w-full">{children}</div>
  );
}
