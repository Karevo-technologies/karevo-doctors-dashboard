"use client";

import { useState, type FormEvent } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { CheckmarkCircle01Icon } from "@hugeicons/core-free-icons";
import { Modal } from "@/components/common/Modal";
import { Button } from "@/components/common/Button";
import { BADGE_VARIANT_CLASSES } from "@/components/common/Badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { api, ApiError, RECORD_TYPE_OPTIONS, type UploadedRecordView } from "@/lib/api";
import { cn } from "@/lib/utils";

interface UploadRecordModalProps {
  open: boolean;
  onClose: () => void;
  kidNumber: string;
  onUploaded?: (record: UploadedRecordView) => void;
}

const today = () => new Date().toISOString().slice(0, 10);

// Adds a text record straight to a patient's profile (POST /org/patients/:id/records).
// No patient approval is needed to add a record; reading records needs a visit or consent.
export function UploadRecordModal({ open, onClose, kidNumber, onUploaded }: UploadRecordModalProps) {
  const [title, setTitle] = useState("");
  const [recordType, setRecordType] = useState("");
  const [issuedDate, setIssuedDate] = useState(today);
  const [summary, setSummary] = useState("");
  const [details, setDetails] = useState("");
  const [notes, setNotes] = useState("");
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [uploaded, setUploaded] = useState<UploadedRecordView | null>(null);

  const isValid =
    title.trim().length >= 2 &&
    recordType !== "" &&
    !!issuedDate &&
    summary.trim().length >= 2 &&
    details.trim().length >= 1;

  const reset = () => {
    setTitle("");
    setRecordType("");
    setIssuedDate(today());
    setSummary("");
    setDetails("");
    setNotes("");
    setTouched(false);
    setError("");
    setUploaded(null);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!isValid) return;
    const option = RECORD_TYPE_OPTIONS.find((o) => o.type === recordType);
    if (!option) return;
    setSubmitting(true);
    setError("");
    try {
      const record = await api<UploadedRecordView>(
        `/org/patients/${encodeURIComponent(kidNumber)}/records`,
        {
          method: "POST",
          body: {
            title: title.trim(),
            type: option.type,
            category: option.category,
            issuedDate,
            summary: summary.trim(),
            details: details.trim(),
            ...(notes.trim() ? { notes: notes.trim() } : {}),
          },
        },
      );
      setUploaded(record);
      onUploaded?.(record);
    } catch (err) {
      setError(err instanceof ApiError ? err.display : "Couldn't upload the record. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} onClose={handleClose} title={uploaded ? "Record Uploaded" : "Upload Record"}>
      {uploaded ? (
        <div className="flex flex-col items-center gap-3 py-4 text-center">
          <div
            className={cn(
              "flex size-14 items-center justify-center rounded-full duration-300 animate-in zoom-in-50",
              BADGE_VARIANT_CLASSES.approved
            )}
          >
            <HugeiconsIcon icon={CheckmarkCircle01Icon} size={28} />
          </div>
          <div className="animate-in fade-in slide-in-from-bottom-1 duration-300">
            <p className="font-semibold text-foreground">{uploaded.title ?? uploaded.type} was uploaded</p>
            <p className="mt-1 text-sm text-muted-foreground">
              It&apos;s now in {uploaded.patient.name}&apos;s Karevo records.
            </p>
          </div>
          <Button className="mt-2 h-auto rounded-full px-5 py-2.5" onClick={handleClose}>
            Done
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Record Title</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Full blood count — June 2026"
              maxLength={120}
            />
            {touched && title.trim().length < 2 && (
              <p className="text-xs text-destructive">Record title is required</p>
            )}
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Record Type</Label>
              <Select value={recordType} onValueChange={(v) => setRecordType(v ?? "")}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select record type" />
                </SelectTrigger>
                <SelectContent>
                  {RECORD_TYPE_OPTIONS.map(({ type }) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {touched && !recordType && (
                <p className="text-xs text-destructive">Record type is required</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label>Date Issued</Label>
              <Input
                type="date"
                value={issuedDate}
                max={today()}
                onChange={(e) => setIssuedDate(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Summary</Label>
            <Input
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="All markers within normal range"
              maxLength={500}
            />
            {touched && summary.trim().length < 2 && (
              <p className="text-xs text-destructive">A one-line summary is required</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label>Details</Label>
            <Textarea
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              rows={5}
              maxLength={10000}
              placeholder="Full results, readings, dosage or findings"
            />
            {touched && !details.trim() && (
              <p className="text-xs text-destructive">Record details are required</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label>Internal Notes (optional)</Label>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} maxLength={2000} />
          </div>
          {error && <p className="text-xs text-destructive">{error}</p>}
          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="ghost"
              className="h-auto rounded-full px-4 py-2.5"
              onClick={handleClose}
            >
              Cancel
            </Button>
            <Button type="submit" loading={submitting} className="h-auto rounded-full px-4 py-2.5">
              Upload Record
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
