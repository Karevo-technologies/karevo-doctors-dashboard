"use client";

import Image from "next/image";
import type { OrgKind, OrgRecordView, PatientRef, RecordFieldValue } from "@/lib/api";
import { formatDateOnly } from "@/utils/formatDate";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

const KIND_LABEL: Record<OrgKind, string> = {
  hospital: "Hospital",
  clinic: "Clinic",
  lab: "Laboratory",
  pharmacy: "Pharmacy",
  insurer: "Health insurer",
  school: "School health service",
  employer: "Workplace health service",
  other: "Health organisation",
};

type Cell = { key: string; label: string; value: string; wide: boolean };

/**
 * Groups fields under their section headings. A field is wide when it's long;
 * a short field left alone on its row is widened too, so the boxes stay closed.
 */
function paperSections(fields: RecordFieldValue[]) {
  const out: { name: string; cells: Cell[] }[] = [];
  for (const f of fields) {
    const cell = { key: f.key, label: f.label, value: f.value, wide: f.value.length > 48 || f.value.includes("\n") };
    const last = out[out.length - 1];
    if (last?.name === f.section) last.cells.push(cell);
    else out.push({ name: f.section, cells: [cell] });
  }
  for (const s of out) {
    let col = 0;
    s.cells.forEach((c, i) => {
      if (c.wide) return void (col = 0);
      const next = s.cells[i + 1];
      if (col === 0 && (!next || next.wide)) c.wide = true;
      else col = col === 0 ? 1 : 0;
    });
  }
  return out;
}

function initials(name: string) {
  const words = name.replace(/[^\p{L}\p{N} ]/gu, "").split(/\s+/).filter(Boolean);
  return (words.length > 1 ? words[0][0] + words[1][0] : (words[0] ?? "?").slice(0, 2)).toUpperCase();
}

const show = (v: string) => (DATE.test(v) ? formatDateOnly(v) : v);

/** A line on the form: the label, then the value written on the rule. */
function FormLine({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex min-w-0 items-end gap-2">
      <span className="shrink-0 text-[13px] font-semibold text-[#1a1530]">{label}:</span>
      <span className={`min-w-0 flex-1 break-words border-b border-[#1a1530]/45 pb-0.5 text-[15px] text-[#26137f] ${mono ? "font-mono text-[14px]" : ""}`}>{value}</span>
    </div>
  );
}

/**
 * A record laid out like the paper form a clinic would hand over: letterhead,
 * title, the patient's lines, boxed sections, and who recorded it. It stays
 * white in dark mode, like paper. The same sheet the patient sees.
 */
export function PaperRecord({ record, patient }: { record: OrgRecordView; patient: PatientRef }) {
  const org = record.issuedBy;
  const sections = record.fields?.length
    ? paperSections(record.fields)
    : paperSections([
        { key: "summary", label: "Summary", section: "Record", value: record.summary },
        ...(record.details ? [{ key: "details", label: "Details", section: "Record", value: record.details }] : []),
      ]).map((s) => ({ ...s, cells: s.cells.map((c) => ({ ...c, wide: true })) }));
  if (record.notes) sections.push({ name: "Notes", cells: [{ key: "notes", label: "Notes from the sender", value: record.notes, wide: true }] });

  return (
    <article
      aria-label={`${record.title ?? record.type} from ${org.name}`}
      className="relative mx-auto w-full max-w-[820px] overflow-hidden rounded-[6px] bg-white px-5 py-7 text-[#1a1530] shadow-[0_1px_2px_rgba(20,10,60,0.08),0_18px_44px_-18px_rgba(20,10,60,0.35)] ring-1 ring-black/5 sm:px-12 sm:py-12"
    >
      {/* Letterhead */}
      <header className="grid grid-cols-[auto_1fr_auto] items-center gap-3 sm:gap-6">
        <span aria-hidden className="grid size-11 place-items-center rounded-full border-2 border-[#3B00C5] font-heading text-[15px] font-bold text-[#3B00C5] sm:size-14 sm:text-[19px]">
          {initials(org.name)}
        </span>
        <div className="min-w-0 text-center">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#5f5875] sm:text-[11px]">{org.kind ? KIND_LABEL[org.kind] : "Health organisation"}</p>
          <h2 className="mt-0.5 break-words font-heading text-[18px] font-bold leading-tight sm:text-[24px]">{org.name}</h2>
          <p className="mt-0.5 text-[11px] text-[#5f5875] sm:text-[12px]">Sent securely through Karevo</p>
        </div>
        <Image src="/karevo-mark.png" alt="Karevo" width={44} height={44} className="size-8 object-contain sm:size-11" />
      </header>
      <div aria-hidden className="mt-4 border-t-2 border-[#1a1530]" />
      <div aria-hidden className="mt-[3px] border-t border-[#1a1530]" />

      <h3 className="mt-6 text-center font-heading text-[17px] font-bold uppercase tracking-[0.14em] sm:text-[20px]">{record.title ?? record.template?.name ?? record.type}</h3>
      {record.template && record.title && record.title !== record.template.name && (
        <p className="mt-1 text-center text-[12px] text-[#5f5875]">{record.template.name}</p>
      )}

      {/* The patient's lines */}
      <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
        <FormLine label="Name" value={patient.name} />
        <FormLine label="Karevo ID" value={patient.karevoId} mono />
        <FormLine label="Date" value={formatDateOnly(record.issuedDate)} />
        <FormLine label="Record type" value={record.type} />
      </div>

      {/* Boxed sections */}
      {sections.map((section) => (
        <section key={section.name} className="mt-7">
          <h4 className="mb-2 text-[12px] font-bold uppercase tracking-[0.12em]">{section.name}</h4>
          <dl className="grid grid-cols-1 border-l border-t border-[#1a1530]/70 sm:grid-cols-2">
            {section.cells.map((c) => (
              <div key={c.key} className={`border-b border-r border-[#1a1530]/70 px-3 py-2 ${c.wide ? "sm:col-span-2" : ""}`}>
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-[#5f5875]">{c.label}</dt>
                <dd className="mt-0.5 whitespace-pre-line break-words text-[15px] leading-relaxed text-[#26137f]">{show(c.value)}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}

      {/* Who recorded it */}
      <div className="mt-10 grid grid-cols-1 items-end gap-8 sm:grid-cols-2">
        <div>
          <p className="min-h-[24px] border-b border-[#1a1530] pb-1 text-[15px] text-[#26137f]">{record.recordedBy ?? org.name}</p>
          <p className="mt-1 text-[12px] font-semibold">Recorded by{record.recordedBy ? `, ${org.name}` : ""}</p>
        </div>
        <div className="flex sm:justify-end">
          <div className="-rotate-3 rounded-md border-2 border-[#3B00C5]/70 px-3 py-1.5 text-center text-[#3B00C5]">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em]">Issued electronically</p>
            <p className="font-heading text-[14px] font-bold tabular-nums">{formatDateOnly(record.issuedDate)}</p>
          </div>
        </div>
      </div>

      <footer className="mt-8 flex flex-col gap-1 border-t border-[#1a1530]/30 pt-3 text-[11px] text-[#5f5875] sm:flex-row sm:justify-between">
        <span className="break-all font-mono">Ref. {record.id.toUpperCase()}</span>
        <span>Received {formatDateOnly(record.receivedAt.slice(0, 10))}</span>
      </footer>
    </article>
  );
}
