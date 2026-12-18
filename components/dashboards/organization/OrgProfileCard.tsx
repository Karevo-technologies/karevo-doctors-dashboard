import { HugeiconsIcon } from "@hugeicons/react";
import { CheckmarkCircle01Icon } from "@hugeicons/core-free-icons";
import type { OrgAccount } from "@/mock/orgData";

function firstName(authorisedPerson: string) {
  return authorisedPerson.replace(/^(Dr|Mrs|Mr|Ms|Miss|Prof|Nurse)\.?\s+/i, "").split(" ")[0] ?? authorisedPerson;
}

export function OrgProfileCard({ org }: { org: OrgAccount }) {
  return (
    <div className="relative overflow-hidden rounded-xl bg-primary px-6 py-7 text-primary-foreground shadow-sm">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.12] [background-image:radial-gradient(circle,rgba(255,255,255,0.8)_1.5px,transparent_1.5px)] [background-size:22px_22px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl"
      />
      <div className="relative flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            Welcome back, {firstName(org.authorisedPerson)}
          </h1>
          <p className="mt-1 text-sm text-primary-foreground/80">
            Here&apos;s what&apos;s happening with {org.name} today.
          </p>
        </div>
        {/* {org.verificationStatus === "verified" && (
          <span className="flex shrink-0 items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
            <HugeiconsIcon icon={CheckmarkCircle01Icon} size={13} />
            Verified
          </span>
        )} */}
      </div>
    </div>
  );
}
