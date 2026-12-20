import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-12 w-full min-w-0 rounded-2xl border-[1.5px] border-transparent bg-muted px-4 text-16 text-ink transition-colors outline-none placeholder:text-ink-soft/70 focus-visible:border-ink-soft/60 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-danger sm:text-15",
        className
      )}
      {...props}
    />
  )
}

export { Input }
