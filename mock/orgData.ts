export interface OrgAccount {
  id: string;
  name: string;
  type: string;
  cacNumber: string;
  email: string;
  phone: string;
  verificationStatus: "verified" | "pending" | "rejected";
  joinedDate: string;
  authorisedPerson: string;
}

export const mockOrg: OrgAccount = {
  id: "ORG-001",
  name: "LAUTECH Student Affairs",
  type: "School",
  cacNumber: "CAC/IT/100234",
  email: "studentaffairs@lautech.edu.ng",
  phone: "08012345678",
  verificationStatus: "verified",
  joinedDate: "2026-05-01",
  authorisedPerson: "Dr. Aminu Bello",
};
