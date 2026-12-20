import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

// The pixel sizes added in app/globals.css. Without this, tailwind-merge takes
// text-15 for a colour and drops it when a real text colour follows.
const twMerge = extendTailwindMerge({
  extend: { theme: { text: ["11", "12", "13", "14", "15", "16", "18", "32"] } },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
