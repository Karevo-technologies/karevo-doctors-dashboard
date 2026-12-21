"use client";

import { useCallback, useMemo, useState, type FormEvent } from "react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  Agreement02Icon,
  Alert02Icon,
  ArrowLeft01Icon,
  Certificate01Icon,
  CheckmarkCircle01Icon,
  ClipboardIcon,
  DocumentValidationIcon,
  FileAttachmentIcon,
  Medicine02Icon,
  NoteEditIcon,
  StethoscopeIcon,
  TestTube01Icon,
  UserAccountIcon,
  VaccineIcon,
} from "@hugeicons/core-free-icons";
import { Modal } from "@/components/common/Modal";
import { Button } from "@/components/common/Button";
import { BADGE_VARIANT_CLASSES } from "@/components/common/Badge";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  api,
  ApiError,
  CATEGORY_LABEL,
  RECORD_TYPE_OPTIONS,
  type RecordTemplate,
  type TemplateField,
  type UploadedRecordView,
} from "@/lib/api";
import { DOCUMENT_ACCEPT, prepareDocument } from "@/lib/documentUpload";
import { useApi } from "@/lib/useApi";
import { cn } from "@/lib/utils";

interface UploadRecordModalProps {
  open: boolean;
  onClose: () => void;
  kidNumber: string;
  onUploaded?: (record: UploadedRecordView) => void;
}

const today = () => new Date().toISOString().slice(0, 10);

const TEMPLATE_ICON: Record<string, IconSvgElement> = {
  medical_record: StethoscopeIcon,
  general_checkup: ClipboardIcon,
  certificate: Certificate01Icon,
  record_release: Agreement02Icon,
  patient_information: UserAccountIcon,
  lab_result: TestTube01Icon,
  prescription: Medicine02Icon,
  vaccination: VaccineIcon,
  allergy: Alert02Icon,
};

/** How the record is written: a template's form, the organisation's own file, or free text. */
type Format = { kind: "template"; template: RecordTemplate } | { kind: "file" } | { kind: "blank" };

// Adds a record to a patient's profile (POST /org/patients/:id/records, or /records/file with a file).
// No patient approval is needed to add a record; reading records needs a visit or consent.
export function UploadRecordModal({ open, onClose, kidNumber, onUploaded }: UploadRecordModalProps) {
  const templates = useApi(useCallback(() => api<RecordTemplate[]>("/org/record-templates"), []));
  const [format, setFormat] = useState<Format | null>(null);
  const [uploaded, setUploaded] = useState<UploadedRecordView | null>(null);

  const handleClose = () => {
    setFormat(null);
    setUploaded(null);
    onClose();
  };

  const title = uploaded
    ? "Record uploaded"
    : !format
      ? "Add a record"
      : format.kind === "template"
        ? format.template.name
        : format.kind === "file"
          ? "Your own file"
          : "Write a record";

  return (
    <Modal open={open} onClose={handleClose} title={title} wide>
      {uploaded ? (
        <Done record={uploaded} onClose={handleClose} />
      ) : !format ? (
        <FormatPicker templates={templates.data ?? null} loading={templates.loading} error={templates.error?.display} onPick={setFormat} />
      ) : (
        <RecordForm
          key={format.kind === "template" ? format.template.key : format.kind}
          format={format}
          kidNumber={kidNumber}
          onBack={() => setFormat(null)}
          onCancel={handleClose}
          onStale={templates.reload}
          onUploaded={(r) => {
            setUploaded(r);
            onUploaded?.(r);
          }}
        />
      )}
    </Modal>
  );
}

function FormatPicker({
  templates,
  loading,
  error,
  onPick,
}: {
  templates: RecordTemplate[] | null;
  loading: boolean;
  error?: string;
  onPick: (f: Format) => void;
}) {
  const own = (templates ?? []).filter((t) => t.id);
  const card = (t: RecordTemplate) => (
    <FormatCard
      key={t.key}
      icon={TEMPLATE_ICON[t.key] ?? NoteEditIcon}
      title={t.name}
      body={t.description}
      onClick={() => onPick({ kind: "template", template: t })}
    />
  );
  return (
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground">Choose a template, or send the record in your own format.</p>
      {error ? (
        <p className="text-sm text-destructive">{error}</p>
      ) : loading && !templates ? (
        <LoadingSpinner />
      ) : (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {(templates ?? []).filter((t) => !t.id).map(card)}
        </div>
      )}
      {own.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Your templates</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">{own.map(card)}</div>
        </div>
      )}
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Your own format</p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <FormatCard
            icon={FileAttachmentIcon}
            title="Upload your own file"
            body="Your hospital's PDF, or a photo of a paper record."
            onClick={() => onPick({ kind: "file" })}
          />
          <FormatCard icon={DocumentValidationIcon} title="Write it yourself" body="A title, a summary and free text." onClick={() => onPick({ kind: "blank" })} />
        </div>
      </div>
    </div>
  );
}

function FormatCard({ icon, title, body, onClick }: { icon: IconSvgElement; title: string; body: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-start gap-3 rounded-2xl border-[1.5px] border-cloud p-3.5 text-left transition-colors hover:border-brand-600 hover:bg-brand-50 focus-visible:border-brand-600 focus-visible:outline-none dark:hover:border-brand-400 dark:hover:bg-brand-950"
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300">
        <HugeiconsIcon icon={icon} size={20} />
      </span>
      <span className="min-w-0">
        <span className="block text-14 font-semibold text-foreground">{title}</span>
        <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">{body}</span>
      </span>
    </button>
  );
}

function RecordForm({
  format,
  kidNumber,
  onBack,
  onCancel,
  onStale,
  onUploaded,
}: {
  format: Format;
  kidNumber: string;
  onBack: () => void;
  onCancel: () => void;
  /** The template changed or was deleted while this form was open */
  onStale: () => void;
  onUploaded: (r: UploadedRecordView) => void;
}) {
  const template = format.kind === "template" ? format.template : null;
  const [values, setValues] = useState<Record<string, string>>({});
  const [title, setTitle] = useState(template?.name ?? "");
  const [recordType, setRecordType] = useState("");
  const [issuedDate, setIssuedDate] = useState(today);
  const [summary, setSummary] = useState("");
  const [details, setDetails] = useState("");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const sections = useMemo(() => {
    const out: { name: string; fields: TemplateField[] }[] = [];
    for (const field of template?.fields ?? []) {
      const last = out[out.length - 1];
      if (last?.name === field.section) last.fields.push(field);
      else out.push({ name: field.section, fields: [field] });
    }
    return out;
  }, [template]);

  const check = () => {
    const e: Record<string, string> = {};
    if (!issuedDate) e.issuedDate = "Choose the date it was issued.";
    if (template) {
      for (const field of template.fields) {
        if (field.required && !values[field.key]?.trim()) e[`fields.${field.key}`] = `${field.label} is required.`;
      }
      if (title.trim().length < 2) e.title = "Add a title.";
    } else {
      if (title.trim().length < 2) e.title = "Add a title.";
      if (!recordType) e.type = "Choose a record type.";
      if (summary.trim().length < 2) e.summary = "Add a one-line summary.";
      if (format.kind === "blank" && !details.trim()) e.details = "Add the details.";
    }
    if (format.kind === "file" && !file) e.file = "Choose the file to send.";
    return e;
  };

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    const found = check();
    setErrors(found);
    setError("");
    if (Object.keys(found).length) return setError("Check the highlighted fields.");

    const option = RECORD_TYPE_OPTIONS.find((o) => o.type === recordType);
    const fields = Object.fromEntries(Object.entries(values).filter(([, v]) => v.trim()));
    const body = template
      ? { templateKey: template.key, fields, title: title.trim(), issuedDate, ...(notes.trim() ? { notes: notes.trim() } : {}) }
      : {
          title: title.trim(),
          type: option!.type,
          category: option!.category,
          issuedDate,
          summary: summary.trim(),
          ...(details.trim() ? { details: details.trim() } : {}),
          ...(notes.trim() ? { notes: notes.trim() } : {}),
        };

    setSubmitting(true);
    try {
      const path = `/org/patients/${encodeURIComponent(kidNumber)}/records`;
      let record: UploadedRecordView;
      if (file) {
        const form = new FormData();
        form.append("data", JSON.stringify(body));
        form.append("file", await prepareDocument(file));
        record = await api<UploadedRecordView>(`${path}/file`, { method: "POST", body: form });
      } else {
        record = await api<UploadedRecordView>(path, { method: "POST", body });
      }
      onUploaded(record);
    } catch (err) {
      if (err instanceof ApiError) {
        const known = new Set(template?.fields.map((f) => `fields.${f.key}`));
        const stale = template?.id && Object.keys(err.fields ?? {}).some((k) => k === "templateKey" || (k.startsWith("fields.") && !known.has(k)));
        setErrors(err.fields ?? {});
        setError(stale ? "An admin changed or deleted this template. Go back and choose a format again." : err.display);
        if (stale) onStale();
      } else {
        setError(err instanceof Error ? err.message : "Couldn't upload the record. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const set = (key: string, v: string) => setValues((cur) => ({ ...cur, [key]: v }));

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
        <HugeiconsIcon icon={ArrowLeft01Icon} size={16} />
        Choose another format
      </button>

      {template && (
        <p className="text-sm text-muted-foreground">
          {template.description} Filed under <span className="font-medium text-foreground">{CATEGORY_LABEL[template.category]}</span>.
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field id="title" label="Title" error={errors.title}>
          <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} placeholder={template ? undefined : "Discharge summary, June 2026"} />
        </Field>
        <Field id="issuedDate" label="Date issued" error={errors.issuedDate}>
          <Input id="issuedDate" type="date" value={issuedDate} max={today()} onChange={(e) => setIssuedDate(e.target.value)} />
        </Field>
      </div>

      {!template && (
        <>
          <Field id="type" label="Record type" error={errors.type}>
            <select
              id="type"
              value={recordType}
              onChange={(e) => setRecordType(e.target.value)}
              className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground"
            >
              <option value="">Choose a type</option>
              {RECORD_TYPE_OPTIONS.map(({ type, category }) => (
                <option key={type} value={type}>
                  {type} ({CATEGORY_LABEL[category]})
                </option>
              ))}
            </select>
          </Field>
          <Field id="summary" label="Summary" hint="One line the patient sees in their list." error={errors.summary}>
            <Input id="summary" value={summary} onChange={(e) => setSummary(e.target.value)} maxLength={500} placeholder="Discharged in good health" />
          </Field>
        </>
      )}

      {sections.map((section) => (
        <fieldset key={section.name} className="space-y-4 rounded-2xl border border-cloud p-4">
          <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{section.name}</legend>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {section.fields.map((field) => (
              <TemplateInput key={field.key} field={field} value={values[field.key] ?? ""} onChange={(v) => set(field.key, v)} error={errors[`fields.${field.key}`]} />
            ))}
          </div>
        </fieldset>
      ))}

      {format.kind === "blank" && (
        <Field id="details" label="Details" error={errors.details}>
          <Textarea id="details" value={details} onChange={(e) => setDetails(e.target.value)} rows={6} maxLength={10000} placeholder="Full results, readings, dosage or findings" />
        </Field>
      )}

      {format.kind !== "blank" && (
        <Field
          id="file"
          label={format.kind === "file" ? "File" : "Attach a file too (optional)"}
          hint="PDF, JPG or PNG, up to 4 MB. Big photos are made smaller before sending."
          error={errors.file}
        >
          <Input
            id="file"
            type="file"
            accept={DOCUMENT_ACCEPT}
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="h-auto py-2 file:mr-3 file:rounded-full file:border-0 file:bg-brand-50 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-brand-700"
          />
        </Field>
      )}

      {format.kind === "file" && (
        <Field id="details" label="Notes for the patient (optional)">
          <Textarea id="details" value={details} onChange={(e) => setDetails(e.target.value)} rows={3} maxLength={10000} />
        </Field>
      )}

      <Field id="notes" label="Internal notes (optional)" hint="Only your organisation sees these.">
        <Textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} maxLength={2000} />
      </Field>

      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <div className="flex justify-end gap-3 pt-1">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={submitting}>
          Send to patient
        </Button>
      </div>
    </form>
  );
}

function TemplateInput({ field, value, onChange, error }: { field: TemplateField; value: string; onChange: (v: string) => void; error?: string }) {
  const id = `f-${field.key}`;
  const wide = field.kind === "longtext" || (field.kind === "choice" && (field.options?.length ?? 0) > 3);
  return (
    <div className={cn(wide && "sm:col-span-2")}>
      <Field id={id} label={field.label} required={field.required} hint={field.hint} error={error}>
        {field.kind === "longtext" ? (
          <Textarea id={id} value={value} onChange={(e) => onChange(e.target.value)} rows={3} maxLength={4000} aria-invalid={!!error} />
        ) : field.kind === "date" ? (
          <Input id={id} type="date" value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error} />
        ) : field.kind === "choice" ? (
          <div role="radiogroup" aria-labelledby={`${id}-label`} className="flex flex-wrap gap-2">
            {field.options!.map((option) => (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={value === option}
                onClick={() => onChange(value === option ? "" : option)}
                className={cn(
                  "rounded-full border-[1.5px] px-3.5 py-1.5 text-13 font-medium transition-colors",
                  value === option
                    ? "border-brand-600 bg-brand-50 text-brand-800 dark:border-brand-400 dark:bg-brand-950 dark:text-brand-200"
                    : "border-cloud text-foreground hover:border-brand-300",
                )}
              >
                {option}
              </button>
            ))}
          </div>
        ) : (
          <Input id={id} value={value} onChange={(e) => onChange(e.target.value)} maxLength={200} aria-invalid={!!error} />
        )}
      </Field>
    </div>
  );
}

function Field({
  id,
  label,
  required,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} id={`${id}-label`}>
        {label}
        {required && <span className="text-destructive"> *</span>}
      </Label>
      {children}
      {error ? <p className="text-xs text-destructive">{error}</p> : hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

function Done({ record, onClose }: { record: UploadedRecordView; onClose: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 py-4 text-center">
      <div className={cn("flex size-14 items-center justify-center rounded-full duration-300 animate-in zoom-in-50", BADGE_VARIANT_CLASSES.approved)}>
        <HugeiconsIcon icon={CheckmarkCircle01Icon} size={28} />
      </div>
      <div className="animate-in fade-in slide-in-from-bottom-1 duration-300">
        <p className="font-semibold text-foreground">{record.title ?? record.type} was sent</p>
        <p className="mt-1 text-sm text-muted-foreground">It&apos;s now in {record.patient.name}&apos;s Karevo records.</p>
      </div>
      <Button className="mt-2" onClick={onClose}>
        Done
      </Button>
    </div>
  );
}
