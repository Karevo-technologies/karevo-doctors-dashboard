export interface PatientSearchResult {
  kidNumber: string;
  firstName: string;
  lastName: string;
  profileExists: boolean;
}

// Lookup table standing in for the patient search API. Any K-ID not listed here is "not found".
export const mockPatients: PatientSearchResult[] = [
  { kidNumber: "KID-20260001", firstName: "Amara", lastName: "Okafor", profileExists: true },
  { kidNumber: "KID-20260002", firstName: "Emeka", lastName: "Nwosu", profileExists: true },
  { kidNumber: "KID-20260003", firstName: "Fatima", lastName: "Bello", profileExists: true },
  { kidNumber: "KID-20260004", firstName: "Chinedu", lastName: "Eze", profileExists: true },
];

export function findPatientByKid(kidNumber: string): PatientSearchResult | null {
  return mockPatients.find((p) => p.kidNumber === kidNumber) ?? null;
}
