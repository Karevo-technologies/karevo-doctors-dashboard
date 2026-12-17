export interface PatientRecord {
  id: string;
  kidNumber: string;
  title: string;
  recordType: string;
  fileName: string;
  notes: string;
  uploadedAt: string;
}

// Records an org has uploaded directly to a patient's profile, standing in for a file store.
// Distinct from RecordRequest (mock/requestData.ts), which tracks patient-approved access requests.
export const mockPatientRecords: PatientRecord[] = [
  {
    id: "REC-001",
    kidNumber: "KID-20260001",
    title: "Routine Vaccination Card",
    recordType: "Vaccination History",
    fileName: "vaccination-card.pdf",
    notes: "Uploaded at registration for school resumption clearance.",
    uploadedAt: "2026-06-01T10:00:00Z",
  },
];
