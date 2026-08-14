export type TeamMemberRole = "admin" | "member";

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: TeamMemberRole;
  addedDate: string;
}

export const mockTeamMembers: TeamMember[] = [
  {
    id: "TEAM-001",
    name: "Dr. Aminu Bello",
    email: "aminu.bello@lautech.edu.ng",
    role: "admin",
    addedDate: "2026-05-01",
  },
  {
    id: "TEAM-002",
    name: "Mrs. Folake Adewale",
    email: "folake.adewale@lautech.edu.ng",
    role: "member",
    addedDate: "2026-05-20",
  },
  {
    id: "TEAM-003",
    name: "Mr. Chuka Okonkwo",
    email: "chuka.okonkwo@lautech.edu.ng",
    role: "member",
    addedDate: "2026-06-15",
  },
];
