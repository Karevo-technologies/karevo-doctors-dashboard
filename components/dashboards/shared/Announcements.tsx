"use client";

import { useCallback, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, Megaphone01Icon } from "@hugeicons/core-free-icons";
import { api, type ActiveBroadcast } from "@/lib/api";
import { useApi } from "@/lib/useApi";

const HIDDEN_KEY = "karevo-hidden-announcements";

function hiddenIds(): string[] {
  try {
    return JSON.parse(localStorage.getItem(HIDDEN_KEY) ?? "[]");
  } catch {
    return [];
  }
}

/** Announcements from Karevo (super admin Support page). Each one stays hidden on this device once dismissed. */
export function Announcements() {
  const list = useApi(useCallback(() => api<ActiveBroadcast[]>("/org/broadcasts"), []));
  const [hidden, setHidden] = useState<string[]>(() => (typeof window === "undefined" ? [] : hiddenIds()));

  const shown = (list.data ?? []).filter((b) => !hidden.includes(b.id));
  if (!shown.length) return null;

  const hide = (id: string) => {
    // Keep only ids still showing, so the list doesn't grow forever.
    const next = [...hidden.filter((h) => list.data?.some((b) => b.id === h)), id];
    localStorage.setItem(HIDDEN_KEY, JSON.stringify(next));
    setHidden(next);
  };

  return (
    <div className="mb-5 space-y-3">
      {shown.map((b) => (
        <div
          key={b.id}
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-brand-200 bg-brand-50 p-4 text-brand-950 dark:border-brand-800 dark:bg-brand-950 dark:text-brand-50"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-brand-700 dark:bg-brand-900 dark:text-brand-200">
            <HugeiconsIcon icon={Megaphone01Icon} size={20} />
          </span>
          <div className="min-w-0 flex-1 text-14">
            <p className="font-semibold">{b.title}</p>
            <p className="mt-0.5 whitespace-pre-wrap break-words">{b.body}</p>
          </div>
          <button
            type="button"
            aria-label={`Hide "${b.title}"`}
            className="-mt-1 -mr-1 grid size-9 shrink-0 place-items-center rounded-full text-brand-700 hover:bg-brand-100 dark:text-brand-200 dark:hover:bg-brand-900"
            onClick={() => hide(b.id)}
          >
            <HugeiconsIcon icon={Cancel01Icon} size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
