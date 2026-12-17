"use client";

import { useRef, useState, type FormEvent } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { CheckmarkCircle01Icon, FileUploadIcon } from "@hugeicons/core-free-icons";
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
import { RECORD_TYPES } from "@/mock/requestData";
import { useOrgData } from "@/context/OrgDataContext";
import type { PatientRecord } from "@/mock/patientRecordsData";
import { cn } from "@/lib/utils";

interface UploadRecordModalProps {
  open: boolean;
  onClose: () => void;
  kidNumber: string;
  onUploaded?: (record: PatientRecord) => void;
}

// Attaches a record file directly to a patient's profile — no patient approval required,
// unlike the request/approve flow in RequestForm.
export function UploadRecordModal({ open, onClose, kidNumber, onUploaded }: UploadRecordModalProps) {
  const { uploadRecord } = useOrgData();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState("");
  const [recordType, setRecordType] = useState("");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [touched, setTouched] = useState(false);
  const [uploaded, setUploaded] = useState<PatientRecord | null>(null);

  const isValid = title.trim() !== "" && recordType !== "" && file !== null;

  const reset = () => {
    setTitle("");
    setRecordType("");
    setNotes("");
    setFile(null);
    setTouched(false);
    setUploaded(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!isValid || !file) return;
    const record = uploadRecord({
      kidNumber,
      title: title.trim(),
      recordType,
      fileName: file.name,
      notes: notes.trim(),
    });
    setUploaded(record);
    onUploaded?.(record);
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
            <p className="font-semibold text-foreground">{uploaded.title} was uploaded</p>
            <p className="mt-1 text-sm text-muted-foreground">
              It now appears on this patient&apos;s record list.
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
              placeholder="Blood Test Result — June 2026"
            />
            {touched && !title.trim() && (
              <p className="text-xs text-destructive">Record title is required</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label>Record Type</Label>
            <Select value={recordType} onValueChange={(v) => setRecordType(v ?? "")}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select record type" />
              </SelectTrigger>
              <SelectContent>
                {RECORD_TYPES.map((type) => (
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
            <Label>File</Label>
            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-border px-3.5 py-2.5 text-sm text-muted-foreground hover:bg-muted">
              <HugeiconsIcon icon={FileUploadIcon} size={16} className="shrink-0" />
              <span className="truncate">{file ? file.name : "Choose a file to upload"}</span>
              <input
                ref={fileInputRef}
                type="file"
                className="sr-only"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </label>
            {touched && !file && <p className="text-xs text-destructive">A file is required</p>}
          </div>
          <div className="space-y-1.5">
            <Label>Notes (optional)</Label>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="ghost"
              className="h-auto rounded-full px-4 py-2.5"
              onClick={handleClose}
            >
              Cancel
            </Button>
            <Button type="submit" className="h-auto rounded-full px-4 py-2.5">
              Upload Record
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
