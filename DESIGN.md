# Karevo Dashboard Design Principles

This document describes the design system already implemented across the Karevo
dashboards (organization, admin, and any future user type). It isn't a proposal —
it's a record of the conventions the existing code follows, written down so every
new page, modal, or dashboard follows the same rules instead of drifting from them.

If you're adding a new screen, a new user-type dashboard, or a new component: read
this first, then build on the existing pieces in `components/ui/` and
`components/common/` rather than writing new markup from scratch.

**One brand.** These dashboards look like the Karevo users app (`karevo-users-webapp`):
the same purple scale, type, pill buttons, sunken inputs, 28px panels, illustrations and
phone navigation. When one changes, change the other.

## 1. Two layers of components — never raw HTML elements

- **`components/ui/*`** — the base primitives (shadcn/ui on top of `@base-ui/react`):
  `Button`, `Input`, `Label`, `Textarea`, `Select`, `Card`, `Dialog`, `Badge`, `Tabs`,
  `DropdownMenu`, `Spinner`. These carry the raw styling and accessibility behavior.
- **`components/common/*`** — thin app-level wrappers around those primitives that add
  Karevo-specific behavior: `Button` (adds a `loading` prop with a spinner), `Modal`
  (wraps `Dialog` with a title), `Badge` (adds the status color system, see §4),
  `EmptyState`, `LoadingSpinner`. `kit.tsx` has the page pieces: `PageIntro`, `Panel`,
  `ListRow`, `SummaryRow`, `Avatar`, `ActionCircle`, `Segmented`, `BackButton`, `Alert`.
  `illustrations.tsx` has Karevo's own drawings for milestones.

**Rule:** every feature is built from these two layers. Never write a raw `<input>`,
`<button>`, or `<textarea>` for product UI — use `Input`/`Button`/`Textarea`.

Shared cross-dashboard pieces live in `components/dashboards/shared/`: `DashboardShell`
(which holds `Sidebar`, `MobileNav`, `MoreDrawer` and `Navbar`), `StatusBadge`,
`ActivityLogItem`, `ThemeToggle`, `ProtectedRoute`, `VerifiedBadge`, `ViewSwitcher`.
Sign-in, sign-up and invite screens use `components/auth/` (`AuthShell`, `AuthInputs`).

## 2. Color — tokens only, never hardcoded hex/oklch

All color lives in CSS variables defined once in `app/globals.css`, with a light set
under `:root` and a dark set under `.dark` (switched via `next-themes`, see
`components/theme-provider.tsx` and `ThemeToggle`). Product code references them only
through Tailwind's token classes:

| Token class | Use |
|---|---|
| `bg-background` / `text-foreground` | Page background / default text |
| `bg-card` / `text-card-foreground` | Card and panel surfaces |
| `bg-primary` / `text-primary-foreground` | Primary actions, active nav, avatar chips |
| `bg-accent` / `text-accent-foreground` | Active sidebar item, subtle highlight chips |
| `bg-muted` / `text-muted-foreground` | Secondary text, hover backgrounds, subtle fills |
| `border-border` | All borders |
| `text-destructive` | Form validation errors |
| `bg-paper` | Page behind the panels |
| `text-ink` / `text-ink-soft` / `border-cloud` | Same as foreground / muted-foreground / border, named as in the users app |
| `brand-50` … `brand-950` | Karevo purple. Only on things you can press, and brand art |
| `success`, `warning`, `danger` (+ `-soft`) | State: done, waiting, declined |

**Rule:** don't write `#4338ca`, `bg-[#faf9f6]`, or any other literal color in a
component. If a token doesn't exist for what you need, add one to `globals.css`
(light **and** dark values) rather than inlining a hex value — an inlined color skips
dark mode entirely.

The only intentional exceptions are brand-specific marks that are never meant to
re-theme: the Twitter-blue checkmark fill in `VerifiedBadge.tsx`, and the semantic
status palette below.

## 3. Typography

Two font families, loaded in `app/layout.tsx` and wired to CSS variables:

- **Inter** (`--font-sans` / `font-sans`) — body text, the default for everything.
- **Space Grotesk** (`--font-heading` / `font-heading`) — applied automatically to
  every `h1`–`h6` via the base layer in `globals.css`; don't apply it manually.

Sizes are the pixel scale in `globals.css`, shared with the users app: `text-11` to
`text-18`, then `text-32` for page titles. A size added there must also be listed in
`lib/utils.ts`, or `cn()` takes it for a colour and drops it.

## 4. Status colors — one palette, reused everywhere

`BADGE_VARIANT_CLASSES` in `components/common/Badge.tsx` is the single source of
truth for status coloring:

```ts
pending:  bg-warning-soft text-warning
approved: bg-success-soft text-success
declined: bg-danger-soft text-danger
viewed:   brand-50 / brand-700
neutral:  bg-muted text-muted-foreground
```

This same map drives `Badge`, `StatusBadge` and any
inline colored banner or icon circle that needs to communicate a status. When you
need a new status color, add it here once — don't invent a one-off color in a page.

## 5. Icons — Hugeicons only

Every icon in the dashboards comes from `@hugeicons/react` (`HugeiconsIcon`) with
icon data from `@hugeicons/core-free-icons`. `lucide-react` is present only as an
internal dependency of shadcn primitives — never import it directly in product code.

Typical sizes by context: `12` inside a `Badge`, `15–16` inside buttons and inline
banners, `16–18` in the navbar and sidebar, `20–22` in avatars and `EmptyState`
icons.

## 6. Shape and spacing

- **Panels**: lists go in one `Panel` (28px radius, hairline border) as divided rows, not one
  card per row. `Card` has the same shape, for free content such as a form.
- **Buttons**: pills by default; don't override their shape. Sizes: `sm` (36px), default
  (44px), `lg` (56px, auth screens). Variants: default, `secondary`, `outline`, `ghost`,
  `destructive`.
- **Inputs**: filled, 48px, `rounded-2xl`.
- **Dialogs**: a sheet from the bottom on phones, a centred card from `sm` up.

## 7. Recurring patterns

- **Avatar / initials chip**: `Avatar` from `kit.tsx`, for people and for row icons.
- **Empty states**: always the shared `EmptyState` component — icon in a muted circle,
  title, one-line message, optional action button. Never a bare "No data" string.
- **Forms**: `Label` + `Input`/`Textarea`/`Select`, a `touched` boolean set on submit,
  and inline `text-xs text-destructive` messages under the field that failed
  validation (see `RequestForm`, `AddPatientModal`, `UploadRecordModal`). Submit
  buttons use the common `Button`'s `loading` prop instead of hand-rolled disabled
  text.
- **Modals**: always the shared `Modal` wrapper. A create/submit flow that succeeds
  swaps its content for a success state — a `size-14` circle in the `approved` status
  color containing a checkmark icon (`animate-in zoom-in-50`), a one-line confirmation
  message, and a closing action.
- **Inline warning/info banners**: `Alert` with a `tone`.

## 8. Navigation shell

Every authenticated dashboard role uses the same shell:

- `ProtectedRoute` gates the whole layout behind auth.
- `DashboardShell` takes one `NavItem[]` per role, defined in that role's `layout.tsx`.
- From `lg` up: a fixed rail (`Sidebar`) and a top bar with patient search (`Ctrl K`), the
  `ViewSwitcher`, the theme toggle and who's signed in.
- Below `lg`: a floating tab bar (`MobileNav`) with the first `tabs` items, "Check in"
  raised in the middle for verified organisations, and the rest in the "More" sheet.

## 9. Responsive rules

- `DashboardShell` sets the page width and padding. Single-column pages add `max-w-3xl`.
- Layouts that sit side-by-side on desktop stack on phones. Give a grid `grid-cols-1` as its
  base, or long text stretches it past the screen.
- Auth cards on desktop are exactly as tall as the window, so the page never scrolls. The
  `short:` variant tightens them on laptops.

## 10. Anti-patterns to avoid

Don't:

- ❌ Hardcoded hex/oklch colors in a component (`bg-[#4338ca]`, `text-[#7a847f]`).
- ❌ `lucide-react` icons in product UI (Hugeicons only).
- ❌ Raw `<input>` / `<button>` / `<textarea>` instead of the shared components.
- ❌ Arbitrary pixel font sizes (`text-[15px]`) instead of the type scale.
- ❌ A bare `<div>` standing in for `Card`/`CardContent` around a content block.
- ❌ A one-off status color instead of adding it to `BADGE_VARIANT_CLASSES`.

## 11. Checklist for a new page or dashboard role

1. Wrap the route in a `layout.tsx` using `ProtectedRoute` + `DashboardShell`,
   with a role-specific `NAV_ITEMS` array.
2. Build content from `Card`/`CardContent`, `Button`, `Input`/`Label`/`Textarea`/
   `Select`, and `Badge` — not raw elements.
3. Use only theme-token color classes; add a token to `globals.css` (light + dark) if
   you need a color that doesn't exist yet.
4. Use Hugeicons for every icon.
5. Reuse `EmptyState` for empty/zero-data states, and the success-state modal pattern
   (§7) for create/submit flows.
6. Check the page at phone width and in dark mode before calling it done.
