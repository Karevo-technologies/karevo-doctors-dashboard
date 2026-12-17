"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { CheckmarkCircle01Icon } from "@hugeicons/core-free-icons";
import { Modal } from "@/components/common/Modal";
import { Button } from "@/components/common/Button";
import { BADGE_VARIANT_CLASSES } from "@/components/common/Badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useOrgData } from "@/context/OrgDataContext";
import type { PatientSearchResult } from "@/mock/patientData";
import { cn } from "@/lib/utils";

interface AddPatientModalProps {
  open: boolean;
  onClose: () => void;
  onCreated?: (patient: PatientSearchResult) => void;
}

// Registers a new patient and generates their K-ID number
export function AddPatientModal({ open, onClose, onCreated }: AddPatientModalProps) {
  const { addPatient } = useOrgData();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [touched, setTouched] = useState(false);
  const [created, setCreated] = useState<PatientSearchResult | null>(null);

  const isValid = firstName.trim() !== "" && lastName.trim() !== "";

  const reset = () => {
    setFirstName("");
    setLastName("");
    setTouched(false);
    setCreated(null);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!isValid) return;
    const patient = addPatient({ firstName: firstName.trim(), lastName: lastName.trim() });
    setCreated(patient);
    onCreated?.(patient);
  };

  return (
    <Modal open={open} onClose={handleClose} title={created ? "Patient Added" : "Add Patient"}>
      {created ? (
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
            <p className="font-semibold text-foreground">
              {created.firstName} {created.lastName} was added
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Their K-ID number is{" "}
              <span className="font-medium text-foreground">{created.kidNumber}</span>.
            </p>
          </div>
          <div className="mt-2 flex gap-3">
            <Button variant="ghost" className="h-auto rounded-full px-5 py-2.5" onClick={handleClose}>
              Done
            </Button>
            <Link href={`/dashboards/organization/patients/${created.kidNumber}`} onClick={handleClose}>
              <Button variant="outline" className="h-auto rounded-full px-5 py-2.5">
                View Profile
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label>First name</Label>
            <Input
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Amara"
            />
            {touched && !firstName.trim() && (
              <p className="text-xs text-destructive">First name is required</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label>Last name</Label>
            <Input
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Okafor"
            />
            {touched && !lastName.trim() && (
              <p className="text-xs text-destructive">Last name is required</p>
            )}
            <p className="text-xs text-muted-foreground">
              A new K-ID number will be generated for this patient.
            </p>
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
              Add Patient
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
