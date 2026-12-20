"use client";

import { useCallback, useState, type FormEvent, type ReactNode } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { CheckmarkCircle01Icon, Building01Icon, Mail01Icon } from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { useAuth } from "@/context/AuthContext";
import { Badge, BADGE_VARIANT_CLASSES } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, ApiError, ORG_KIND_LABEL, type OrgKind, type OrgProfileView, type OrgVerificationView } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { formatDateOnly } from "@/utils/formatDate";
import { cn } from "@/lib/utils";

function initials(name: string) {
  const words = name.split(" ").filter(Boolean);
  return ((words[0]?.[0] ?? "") + (words[1]?.[0] ?? "")).toUpperCase();
}

type ProfileForm = {
  name: string;
  kind: OrgKind;
  cacNumber: string;
  email: string;
  phone: string;
  authorisedPerson: string;
};

function toForm(p: OrgProfileView): ProfileForm {
  return {
    name: p.name,
    kind: p.kind,
    cacNumber: p.cacNumber ?? "",
    email: p.email ?? "",
    phone: p.phone ?? "",
    authorisedPerson: p.authorisedPerson ?? "",
  };
}

export default function AdminSettingsPage() {
  const { profile } = useAuth();
  if (!profile) return <LoadingSpinner />;
  return <SettingsForm profile={profile} />;
}

function SettingsForm({ profile }: { profile: OrgProfileView }) {
  const { setProfile } = useAuth();
  // Checked against the organisation's documents, so they're fixed from the moment those are sent (D-36).
  const verification = useApi(useCallback(() => api<OrgVerificationView>("/org/verification"), []));
  const locked = profile.status !== "pending" || !!verification.data?.submittedAt;
  const [form, setForm] = useState<ProfileForm>(() => toForm(profile));
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const setField = (field: keyof ProfileForm) => (value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    // Only send what changed; blank optional fields are left as they were.
    const before = toForm(profile);
    const body: Record<string, string> = {};
    (Object.keys(form) as (keyof ProfileForm)[]).forEach((k) => {
      const v = form[k].trim();
      if (v && v !== before[k]) body[k] = v;
    });
    try {
      const updated = Object.keys(body).length
        ? await api<OrgProfileView>("/org/profile", { method: "PATCH", body })
        : profile;
      setProfile(updated);
      setForm(toForm(updated));
      setSaved(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.display : "Couldn't save. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Organisation Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update your organisation&apos;s registered details. Patients see your organisation&apos;s name on records and
          requests.
        </p>
      </div>

      <Card className="rounded-2xl">
        <CardContent className="flex items-center gap-4">
          <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-semibold text-primary-foreground">
            {initials(form.name)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold text-foreground">{form.name}</p>
            <p className="text-sm text-muted-foreground">
              {ORG_KIND_LABEL[form.kind]} · Joined {formatDateOnly(profile.createdAt)}
            </p>
          </div>
          {profile.status === "verified" ? (
            <Badge
              label="Verified"
              variant="approved"
              icon={<HugeiconsIcon icon={CheckmarkCircle01Icon} size={12} />}
            />
          ) : (
            <Badge label={profile.status !== "pending" ? profile.status : verification.data?.submittedAt ? "Awaiting Karevo review" : "Not verified yet"} variant="pending" />
          )}
        </CardContent>
      </Card>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="rounded-2xl">
          <CardContent className="space-y-5">
            <SectionHeading icon={Building01Icon} title="Organisation Details" />
            {locked && (
              <p className="text-xs text-muted-foreground">
                Karevo checks your name, type, CAC number and authorised person against your documents, so you can&apos;t change
                them here. Contact Karevo if one of them is wrong.
              </p>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Organisation Name"
                value={form.name}
                onChange={setField("name")}
                disabled={locked}
                className="sm:col-span-2"
              />
              <div className="space-y-1.5">
                <Label htmlFor="org-kind">Type</Label>
                <select
                  id="org-kind"
                  value={form.kind}
                  onChange={(e) => setField("kind")(e.target.value)}
                  disabled={locked}
                  className="disabled:cursor-not-allowed disabled:opacity-60 h-10 w-full rounded-lg border border-input bg-background px-2.5 text-sm text-foreground"
                >
                  {(Object.keys(ORG_KIND_LABEL) as OrgKind[]).map((k) => (
                    <option key={k} value={k}>
                      {ORG_KIND_LABEL[k]}
                    </option>
                  ))}
                </select>
              </div>
              <Field label="CAC Number" value={form.cacNumber} onChange={setField("cacNumber")} disabled={locked} />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardContent className="space-y-5">
            <SectionHeading icon={Mail01Icon} title="Contact Information" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Email" type="email" value={form.email} onChange={setField("email")} />
              <Field label="Phone" value={form.phone} onChange={setField("phone")} />
              <Field
                label="Authorised Person"
                value={form.authorisedPerson}
                onChange={setField("authorisedPerson")}
                disabled={locked}
                className="sm:col-span-2"
              />
            </div>
          </CardContent>
        </Card>

        {error && <p className="text-sm text-destructive">{error}</p>}

        <div className="flex items-center gap-3">
          <Button type="submit" loading={saving} className="h-auto rounded-full px-4 py-2.5">
            Save Changes
          </Button>
          {saved && (
            <span
              className={cn(
                "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium",
                BADGE_VARIANT_CLASSES.approved
              )}
            >
              <HugeiconsIcon icon={CheckmarkCircle01Icon} size={13} />
              Saved
            </span>
          )}
        </div>
      </form>
    </div>
  );
}

function SectionHeading({ icon, title }: { icon: IconSvgElement; title: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
        <HugeiconsIcon icon={icon} size={15} />
      </div>
      <h2 className="text-sm font-semibold text-foreground">{title}</h2>
    </div>
  );
}

interface FieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  disabled?: boolean;
  className?: string;
}

function Field({ label, value, onChange, type = "text", disabled, className }: FieldProps): ReactNode {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label>{label}</Label>
      <Input type={type} value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled} className="h-10" />
    </div>
  );
}
