"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/common/Button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CATEGORY_LABEL, CONSENT_DAYS, REQUESTABLE_CATEGORIES, type ShareCategory } from "@/lib/api";
import { cn } from "@/lib/utils";

interface RequestFormProps {
  onSubmit: (scope: ShareCategory[], days: number, purpose: string) => void;
  onCancel: () => void;
  submitting: boolean;
  error?: string;
}

// Captures what to request, for how long, and why. The patient approves or
// declines it in their Karevo app (and may approve for fewer days).
export function RequestForm({ onSubmit, onCancel, submitting, error }: RequestFormProps) {
  const [scope, setScope] = useState<ShareCategory[]>([]);
  const [days, setDays] = useState<number>(30);
  const [purpose, setPurpose] = useState("");
  const [touched, setTouched] = useState(false);

  const isValid = scope.length > 0 && purpose.trim().length >= 5;

  const toggle = (c: ShareCategory) =>
    setScope((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!isValid) return;
    onSubmit(scope, days, purpose.trim());
  };

  const chip = (active: boolean) =>
    cn(
      "h-9 rounded-full px-4 text-13 font-semibold transition-colors",
      active
        ? "bg-brand-600 text-white dark:bg-brand-500"
        : "bg-muted text-ink-soft hover:bg-cloud hover:text-ink",
    );

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label>Records to request</Label>
        <div className="flex flex-wrap gap-2">
          {REQUESTABLE_CATEGORIES.map((c) => (
            <button key={c} type="button" aria-pressed={scope.includes(c)} className={chip(scope.includes(c))} onClick={() => toggle(c)}>
              {CATEGORY_LABEL[c]}
            </button>
          ))}
        </div>
        {touched && scope.length === 0 && (
          <p className="text-xs text-destructive">Choose at least one category</p>
        )}
      </div>
      <div className="space-y-1.5">
        <Label>Access for</Label>
        <div className="flex gap-2">
          {CONSENT_DAYS.map((d) => (
            <button key={d} type="button" aria-pressed={days === d} className={chip(days === d)} onClick={() => setDays(d)}>
              {d} days
            </button>
          ))}
        </div>
      </div>
      <div className="space-y-1.5">
        <Label>Reason for Request</Label>
        <Textarea
          value={purpose}
          onChange={(e) => setPurpose(e.target.value)}
          rows={3}
          maxLength={500}
          placeholder="e.g. To review lab results ahead of your consultation"
        />
        {touched && purpose.trim().length < 5 && (
          <p className="text-xs text-destructive">Give a reason of at least 5 characters</p>
        )}
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={submitting}>
          Send Request
        </Button>
      </div>
    </form>
  );
}
