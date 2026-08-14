"use client";

import { useState, type FormEvent } from "react";
import { RECORD_TYPES } from "@/mock/requestData";
import { Button } from "@/components/common/Button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface RequestFormProps {
  onSubmit: (recordType: string, reason: string) => void;
  onCancel: () => void;
  submitting: boolean;
}

// Captures the record type and reason for a record access request
export function RequestForm({ onSubmit, onCancel, submitting }: RequestFormProps) {
  const [recordType, setRecordType] = useState("");
  const [reason, setReason] = useState("");
  const [touched, setTouched] = useState(false);

  const isValid = recordType !== "" && reason.trim() !== "";

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!isValid) return;
    onSubmit(recordType, reason.trim());
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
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
        <Label>Reason for Request</Label>
        <Textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3} />
        {touched && !reason.trim() && (
          <p className="text-xs text-destructive">Reason for request is required</p>
        )}
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={submitting}>
          Submit Request
        </Button>
      </div>
    </form>
  );
}
