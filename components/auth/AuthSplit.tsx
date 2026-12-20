import type { ReactNode } from "react";
import Image from "next/image";
import { Check, ShieldCheck } from "lucide-react";

/** Text input on the sign-in and sign-up pages. */
export const AUTH_INPUT =
  "h-[52px] w-full rounded-full border border-[#e9e7f0] bg-white px-5 text-[15px] text-[#15122b] outline-none transition-colors duration-300 placeholder:text-[#a29fb8] focus:border-[#3b00c5]";

export const AUTH_LABEL = "text-[13px] font-medium text-[#15122b]";

export const AUTH_SUBMIT =
  "group mt-1 inline-flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#3b00c5] text-[15px] font-semibold text-white transition-colors duration-300 hover:bg-[#3200a6] disabled:cursor-not-allowed disabled:opacity-70";

/** Brand panel on the left, form on the right. Shared by sign-in and organisation sign-up. */
export function AuthSplit({ heading, checklist, children }: { heading: ReactNode; checklist: string[]; children: ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-[#3b00c5] px-16 py-14 text-white lg:flex">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.12] [background-image:radial-gradient(circle,rgba(255,255,255,0.8)_1.5px,transparent_1.5px)] [background-size:26px_26px]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-40 -top-40 h-[26rem] w-[26rem] rounded-full bg-white/10 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-48 -left-32 h-80 w-80 rounded-full border border-white/10"
        />

        <div className="relative flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white">
            <Image src="/karevo-mark.png" alt="" width={18} height={18} />
          </span>
          <span className="text-lg font-semibold tracking-tight">Karevo</span>
        </div>

        <div className="relative">
          <h2 className="mb-8 text-4xl font-semibold leading-[1.15] tracking-tight">{heading}</h2>
          <ul className="flex flex-col gap-4">
            {checklist.map((item) => (
              <li key={item} className="flex items-center gap-3 text-[15px] text-white/90">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15">
                  <Check size={13} />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex items-center gap-2 text-[13px] text-white/70">
          <ShieldCheck size={16} />
          Bank-grade encryption. Verified organisations only.
        </div>
      </div>

      <div className="flex w-full flex-col items-center justify-center bg-[#faf9f6] px-4 py-16 lg:w-1/2">
        <div className="w-full max-w-sm">{children}</div>
      </div>
    </div>
  );
}
