"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { CheckmarkCircle01Icon, Building01Icon, Mail01Icon } from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { useAdminData, type OrgProfileUpdate } from "@/context/AdminDataContext";
import { Badge, BADGE_VARIANT_CLASSES } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatDateOnly } from "@/utils/formatDate";
import { cn } from "@/lib/utils";

function initials(name: string) {
  const words = name.split(" ").filter(Boolean);
  return ((words[0]?.[0] ?? "") + (words[1]?.[0] ?? "")).toUpperCase();
}

export default function AdminSettingsPage() {
  const { orgProfile, updateOrgProfile } = useAdminData();
  const [form, setForm] = useState<OrgProfileUpdate>({
    name: orgProfile.name,
    type: orgProfile.type,
    cacNumber: orgProfile.cacNumber,
    email: orgProfile.email,
    phone: orgProfile.phone,
    authorisedPerson: orgProfile.authorisedPerson,
  });
  const [saved, setSaved] = useState(false);

  const setField = (field: keyof OrgProfileUpdate) => (value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    updateOrgProfile(form);
    setSaved(true);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Organisation Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update your organisation&apos;s registered details.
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
              {form.type} · Joined {formatDateOnly(orgProfile.joinedDate)}
            </p>
          </div>
          {orgProfile.verificationStatus === "verified" && (
            <Badge
              label="Verified"
              variant="approved"
              icon={<HugeiconsIcon icon={CheckmarkCircle01Icon} size={12} />}
            />
          )}
        </CardContent>
      </Card>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="rounded-2xl">
          <CardContent className="space-y-5">
            <SectionHeading icon={Building01Icon} title="Organisation Details" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Organisation Name"
                value={form.name}
                onChange={setField("name")}
                className="sm:col-span-2"
              />
              <Field label="Type" value={form.type} onChange={setField("type")} />
              <Field label="CAC Number" value={form.cacNumber} onChange={setField("cacNumber")} />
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
                className="sm:col-span-2"
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center gap-3">
          <Button type="submit" className="h-auto rounded-full px-4 py-2.5">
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
  className?: string;
}

function Field({ label, value, onChange, type = "text", className }: FieldProps): ReactNode {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label>{label}</Label>
      <Input type={type} value={value} onChange={(e) => onChange(e.target.value)} className="h-10" />
    </div>
  );
}
