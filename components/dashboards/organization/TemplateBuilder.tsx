"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, ArrowLeft01Icon, ArrowUp01Icon, Delete02Icon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/common/Button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { api, ApiError, CATEGORY_LABEL, REQUESTABLE_CATEGORIES, type RecordTemplate, type TemplateField } from "@/lib/api";

const MAX_FIELDS = 40;
const SELECT = "h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground";
const CATEGORIES = REQUESTABLE_CATEGORIES.filter((c) => c !== "full");

const KINDS: { kind: TemplateField["kind"]; label: string }[] = [
  { kind: "text", label: "Short text" },
  { kind: "longtext", label: "Long text" },
  { kind: "date", label: "Date" },
  { kind: "choice", label: "Choose one" },
];

interface DraftField {
  id: string;
  label: string;
  kind: TemplateField["kind"];
  required: boolean;
  hint: string;
  /** One choice per line */
  options: string;
}

interface DraftSection {
  id: string;
  name: string;
  fields: DraftField[];
}

const newField = (): DraftField => ({ id: crypto.randomUUID(), label: "", kind: "text", required: false, hint: "", options: "" });
const newSection = (): DraftSection => ({ id: crypto.randomUUID(), name: "", fields: [newField()] });
const choices = (f: DraftField) => f.options.split("\n").map((o) => o.trim()).filter(Boolean);

function toSections(fields: TemplateField[]): DraftSection[] {
  const out: DraftSection[] = [];
  for (const f of fields) {
    let section = out.find((s) => s.name === f.section);
    if (!section) out.push((section = { ...newSection(), name: f.section, fields: [] }));
    section.fields.push({ ...newField(), label: f.label, kind: f.kind, required: !!f.required, hint: f.hint ?? "", options: (f.options ?? []).join("\n") });
  }
  return out;
}

function move<T>(list: T[], from: number, by: number): T[] {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(from + by, 0, item);
  return next;
}

/** Problems keyed the way the API keys them: `fields.<position>.<part>`. */
function findErrors(name: string, category: string, sections: DraftSection[]) {
  const errors: Record<string, string> = {};
  if (name.trim().length < 2) errors.name = "Give the template a name.";
  if (!category) errors.category = "Choose where these records are filed.";
  let i = 0;
  for (const section of sections) {
    for (const field of section.fields) {
      if (!section.name.trim()) errors[`fields.${i}.section`] = "Give the section a name.";
      if (!field.label.trim()) errors[`fields.${i}.label`] = "Give the field a name.";
      if (field.kind === "choice" && choices(field).length < 2) errors[`fields.${i}.options`] = "Add at least two choices, one per line.";
      i++;
    }
  }
  return errors;
}

/** Creates or changes one of the organisation's own record templates (admins only). */
export function TemplateBuilder({
  template,
  start,
  onDone,
  onCancel,
}: {
  /** The template being changed; leave out to create one */
  template?: RecordTemplate;
  /** A template to copy the fields of when creating */
  start?: RecordTemplate;
  onDone: (saved: RecordTemplate) => void;
  onCancel: () => void;
}) {
  const from = template ?? start;
  const [name, setName] = useState(template?.name ?? "");
  const [description, setDescription] = useState(template?.description ?? "");
  const [category, setCategory] = useState<string>(from?.category ?? "");
  const [sections, setSections] = useState<DraftSection[]>(() => (from ? toSections(from.fields) : [newSection()]));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const total = sections.reduce((n, s) => n + s.fields.length, 0);

  const clearErrors = () => {
    setErrors({});
    setError("");
  };

  // Errors are keyed by position, so they'd point at the wrong field once the list changes.
  const change = (next: DraftSection[]) => {
    setSections(next);
    clearErrors();
  };
  const editSection = (id: string, patch: Partial<DraftSection>) => setSections((cur) => cur.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  const editField = (section: DraftSection, id: string, patch: Partial<DraftField>) =>
    editSection(section.id, { fields: section.fields.map((f) => (f.id === id ? { ...f, ...patch } : f)) });

  const removeField = (section: DraftSection, id: string) => {
    const fields = section.fields.filter((f) => f.id !== id);
    change(fields.length ? sections.map((s) => (s.id === section.id ? { ...s, fields } : s)) : sections.filter((s) => s.id !== section.id));
  };

  const save = async (ev: FormEvent) => {
    ev.preventDefault();
    const found = findErrors(name, category, sections);
    setErrors(found);
    setError("");
    if (Object.keys(found).length) return setError("Check the highlighted fields.");

    setSaving(true);
    try {
      const saved = await api<RecordTemplate>(template ? `/org/record-templates/${template.id}` : "/org/record-templates", {
        method: template ? "PUT" : "POST",
        body: {
          name: name.trim(),
          description: description.trim(),
          category,
          fields: sections.flatMap((s) =>
            s.fields.map((f) => ({
              section: s.name.trim(),
              label: f.label.trim(),
              kind: f.kind,
              required: f.required,
              ...(f.hint.trim() ? { hint: f.hint.trim() } : {}),
              ...(f.kind === "choice" ? { options: choices(f) } : {}),
            })),
          ),
        },
      });
      onDone(saved);
    } catch (e) {
      if (e instanceof ApiError) {
        setErrors(e.fields ?? {});
        setError(e.display);
      } else {
        setError("Couldn't save the template. Please try again.");
      }
      setSaving(false);
    }
  };

  // Where each section's first field sits in the whole list, to match the error keys.
  const offsets = sections.map((_, i) => sections.slice(0, i).reduce((n, s) => n + s.fields.length, 0));

  return (
    <form onSubmit={save} onChange={() => setError("")} noValidate className="space-y-6">
      <div>
        <button type="button" onClick={onCancel} className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
          <HugeiconsIcon icon={ArrowLeft01Icon} size={16} />
          All templates
        </button>
        <h1 className="mt-3 font-heading text-2xl font-bold text-ink">{template ? `Change ${template.name}` : "New template"}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {template
            ? "Records you've already sent stay exactly as they were."
            : "Set up the sections and fields your staff fill in. Don't put patient details in the template itself."}
        </p>
      </div>

      <div className="space-y-4 rounded-2xl border border-cloud bg-card p-4 sm:p-5">
        <Row id="template-name" label="Template name" error={errors.name}>
          <Input id="template-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder="Eye clinic report" />
        </Row>
        <Row id="template-description" label="Description (optional)" hint="Helps your staff pick the right template.">
          <Input id="template-description" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={200} />
        </Row>
        <Row id="template-category" label="Filed under" hint="Patients choose what to share by these groups." error={errors.category}>
          <select id="template-category" value={category} onChange={(e) => setCategory(e.target.value)} className={SELECT}>
            <option value="">Choose a group</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABEL[c]}
              </option>
            ))}
          </select>
        </Row>
      </div>

      {sections.map((section, si) => (
        <section key={section.id} aria-label={section.name || `Section ${si + 1}`} className="space-y-4 rounded-2xl border border-cloud bg-card p-4 sm:p-5">
          <div className="flex items-end gap-2">
            <div className="min-w-0 flex-1">
              <Row id={`section-${section.id}`} label={`Section ${si + 1}`} error={errors[`fields.${offsets[si]}.section`]}>
                <Input id={`section-${section.id}`} value={section.name} onChange={(e) => editSection(section.id, { name: e.target.value })} maxLength={60} placeholder="Examination" />
              </Row>
            </div>
            <Tools
              what={section.name || `section ${si + 1}`}
              first={si === 0}
              last={si === sections.length - 1}
              onMove={(by) => change(move(sections, si, by))}
              onRemove={sections.length > 1 ? () => change(sections.filter((s) => s.id !== section.id)) : undefined}
            />
          </div>

          {section.fields.map((field, fi) => {
            const at = `fields.${offsets[si] + fi}`;
            return (
              <div key={field.id} data-field className="space-y-3 rounded-2xl bg-muted/50 p-3.5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_11rem]">
                  <Row id={`label-${field.id}`} label="Field name" error={errors[`${at}.label`]}>
                    <Input id={`label-${field.id}`} value={field.label} onChange={(e) => editField(section, field.id, { label: e.target.value })} maxLength={80} placeholder="Left eye" />
                  </Row>
                  <Row id={`kind-${field.id}`} label="Answer">
                    <select id={`kind-${field.id}`} value={field.kind} onChange={(e) => editField(section, field.id, { kind: e.target.value as DraftField["kind"] })} className={SELECT}>
                      {KINDS.map((k) => (
                        <option key={k.kind} value={k.kind}>
                          {k.label}
                        </option>
                      ))}
                    </select>
                  </Row>
                </div>
                {field.kind === "choice" && (
                  <Row id={`options-${field.id}`} label="Choices, one per line" error={errors[`${at}.options`]}>
                    <Textarea id={`options-${field.id}`} rows={3} value={field.options} onChange={(e) => editField(section, field.id, { options: e.target.value })} placeholder={"Normal\nNeeds glasses\nRefer"} />
                  </Row>
                )}
                <Row id={`hint-${field.id}`} label="Help text (optional)" error={errors[`${at}.hint`]}>
                  <Input id={`hint-${field.id}`} value={field.hint} onChange={(e) => editField(section, field.id, { hint: e.target.value })} maxLength={200} />
                </Row>
                <div className="flex items-center justify-between gap-3">
                  <label className="flex items-center gap-2 text-sm text-foreground">
                    <input type="checkbox" checked={field.required} onChange={(e) => editField(section, field.id, { required: e.target.checked })} className="size-4 accent-brand-600" />
                    Must be filled in
                  </label>
                  <Tools
                    what={field.label || `field ${fi + 1}`}
                    first={fi === 0}
                    last={fi === section.fields.length - 1}
                    onMove={(by) => change(sections.map((s) => (s.id === section.id ? { ...s, fields: move(s.fields, fi, by) } : s)))}
                    onRemove={total > 1 ? () => removeField(section, field.id) : undefined}
                  />
                </div>
              </div>
            );
          })}

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={total >= MAX_FIELDS}
            onClick={() => change(sections.map((s) => (s.id === section.id ? { ...s, fields: [...s.fields, newField()] } : s)))}
          >
            <HugeiconsIcon icon={PlusSignIcon} size={14} />
            Add field
          </Button>
        </section>
      ))}

      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" variant="outline" disabled={total >= MAX_FIELDS} onClick={() => change([...sections, newSection()])}>
          <HugeiconsIcon icon={PlusSignIcon} size={16} />
          Add section
        </Button>
        <span className="text-xs text-muted-foreground">
          {total} of {MAX_FIELDS} fields
        </span>
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-3">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={saving}>
          Save template
        </Button>
      </div>
    </form>
  );
}

function Tools({ what, first, last, onMove, onRemove }: { what: string; first: boolean; last: boolean; onMove: (by: number) => void; onRemove?: () => void }) {
  return (
    <div className="flex shrink-0 items-center gap-1">
      <Button type="button" size="icon-sm" variant="ghost" disabled={first} onClick={() => onMove(-1)} aria-label={`Move ${what} up`}>
        <HugeiconsIcon icon={ArrowUp01Icon} size={16} />
      </Button>
      <Button type="button" size="icon-sm" variant="ghost" disabled={last} onClick={() => onMove(1)} aria-label={`Move ${what} down`}>
        <HugeiconsIcon icon={ArrowDown01Icon} size={16} />
      </Button>
      <Button type="button" size="icon-sm" variant="ghost" disabled={!onRemove} onClick={onRemove} aria-label={`Remove ${what}`}>
        <HugeiconsIcon icon={Delete02Icon} size={16} />
      </Button>
    </div>
  );
}

function Row({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? <p className="text-xs text-destructive">{error}</p> : hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}
