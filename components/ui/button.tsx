import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-[background-color,color,transform] outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[18px]",
  {
    variants: {
      variant: {
        default:
          "bg-brand-600 text-white shadow-[0_6px_16px_-6px_rgba(59,0,197,0.45)] hover:bg-brand-700 dark:bg-brand-500 dark:hover:bg-brand-400",
        outline:
          "border-[1.5px] border-brand-600 text-brand-700 hover:bg-brand-50 dark:border-brand-400 dark:text-brand-300 dark:hover:bg-brand-950",
        secondary: "bg-muted text-brand-700 hover:bg-cloud dark:text-brand-300",
        ghost: "text-ink-soft hover:bg-muted hover:text-ink aria-expanded:bg-muted aria-expanded:text-ink",
        destructive: "bg-danger-soft text-danger hover:bg-danger/15",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-11 px-5 text-14",
        sm: "h-9 gap-1.5 px-4 text-13 [&_svg:not([class*='size-'])]:size-4",
        lg: "h-14 px-6 text-16",
        icon: "size-11",
        "icon-sm": "size-9 [&_svg:not([class*='size-'])]:size-4",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
