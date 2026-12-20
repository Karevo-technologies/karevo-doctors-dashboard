import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-24 w-full py-3 rounded-2xl border-[1.5px] border-transparent bg-muted px-4 text-16 text-ink transition-colors outline-none placeholder:text-ink-soft/70 focus-visible:border-ink-soft/60 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-danger sm:text-15",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
