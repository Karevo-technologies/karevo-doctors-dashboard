/**
 * Karevo organisation API client.
 *
 * Calls go to a relative `/api/v1`, which next.config.ts rewrites to the API
 * (API_PROXY_TARGET). Keeping the API same-origin matters: the staff refresh
 * cookie is `SameSite=Strict`, so a cross-site API would log staff out on
 * every reload.
 *
 * The access token lives in memory only. On a 401 the client refreshes once
 * through the httpOnly cookie and retries the request.
 */

const BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1";

let accessToken: string | null = null;
let refreshing: Promise<OrgAuthResponse | null> | null = null;
let onSessionLost: (() => void) | null = null;
let onTwoFactorRequired: (() => void) | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

/**
 * Called when the API says two-factor must be set up first (D-42), e.g. after
 * it was turned off on another device, so the app can open the setup page.
 */
export function setTwoFactorRequiredHandler(handler: (() => void) | null) {
  onTwoFactorRequired = handler;
}

/** Called when a refresh fails, so the app can drop to the login page. */
export function setSessionLostHandler(handler: (() => void) | null) {
  onSessionLost = handler;
}

export class ApiError extends Error {
  status: number;
  code: string;
  fields?: Record<string, string>;

  constructor(status: number, code: string, message: string, fields?: Record<string, string>) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields;
  }

  /** First field error if there is one, else the message. */
  get display(): string {
    return Object.values(this.fields ?? {})[0] ?? this.message;
  }
}

async function toApiError(res: Response): Promise<ApiError> {
  try {
    const body = await res.json();
    const e = body?.error;
    if (e?.message) return new ApiError(res.status, e.code ?? "ERROR", e.message, e.fields);
  } catch {
    /* non-JSON body */
  }
  return new ApiError(res.status, "ERROR", "Something went wrong. Please try again.");
}

/** Exchange the refresh cookie for a new session. Single-flight. */
export function refreshSession(): Promise<OrgAuthResponse | null> {
  refreshing ??= (async () => {
    try {
      const res = await fetch(`${BASE}/org/auth/refresh`, { method: "POST", credentials: "include" });
      if (!res.ok) {
        accessToken = null;
        return null;
      }
      const body = (await res.json()) as OrgAuthResponse;
      accessToken = body.accessToken;
      return body;
    } catch {
      return null;
    } finally {
      refreshing = null;
    }
  })();
  return refreshing;
}

type Options = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, string | number | undefined>;
  /** Skip the refresh-and-retry on 401 (auth endpoints). */
  noRetry?: boolean;
};

export async function api<T>(path: string, opts: Options = {}): Promise<T> {
  const qs = opts.query
    ? "?" +
      Object.entries(opts.query)
        .filter(([, v]) => v !== undefined && v !== "")
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
        .join("&")
    : "";

  const isForm = opts.body instanceof FormData;
  const send = () =>
    fetch(`${BASE}${path}${qs}`, {
      method: opts.method ?? "GET",
      credentials: "include",
      headers: {
        // For a form, the browser sets the Content-Type and its boundary.
        ...(opts.body !== undefined && !isForm ? { "Content-Type": "application/json" } : {}),
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      body: isForm ? (opts.body as FormData) : opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    });

  let res: Response;
  try {
    res = await send();
  } catch {
    throw new ApiError(0, "NETWORK", "Can't reach Karevo right now. Check your connection.");
  }

  if (res.status === 401 && !opts.noRetry) {
    if (await refreshSession()) {
      res = await send();
    } else {
      onSessionLost?.();
    }
  }

  if (!res.ok) {
    const error = await toApiError(res);
    if (error.code === "TWO_FACTOR_REQUIRED") onTwoFactorRequired?.();
    throw error;
  }
  if (res.status === 204 || res.status === 202) return undefined as T;
  return (await res.json()) as T;
}

/** A file the API sends, such as a record's attachment, opened or saved in the browser. */
export async function downloadFile(path: string, fallbackName: string): Promise<void> {
  const send = () =>
    fetch(`${BASE}${path}`, { credentials: "include", headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {} });
  let res: Response;
  try {
    res = await send();
    if (res.status === 401 && (await refreshSession())) res = await send();
  } catch {
    throw new ApiError(0, "NETWORK", "Can't reach Karevo right now. Check your connection.");
  }
  if (!res.ok) throw await toApiError(res);
  const name = /filename\*=UTF-8''([^;]+)/.exec(res.headers.get("Content-Disposition") ?? "")?.[1];
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement("a");
  a.href = url;
  a.download = name ? decodeURIComponent(name) : fallbackName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

/* ------------------------------------------------------------------ */
/* Types (mirror karevo-be org DTOs)                                   */
/* ------------------------------------------------------------------ */

export type Page<T> = { data: T[]; nextCursor: string | null };

export type OrgKind = "hospital" | "insurer" | "pharmacy" | "lab" | "clinic" | "school" | "employer" | "other";
export type OrgRole = "admin" | "member";

export interface MemberView {
  id: string;
  name: string;
  email: string;
  role: OrgRole;
  status: "invited" | "active" | string;
  createdAt: string;
  activatedAt: string | null;
  /** Authenticator codes are asked for at sign-in */
  twoFactorEnabled?: boolean;
}

export interface OrgProfileView {
  id: string;
  name: string;
  kind: OrgKind;
  status: "pending" | "verified" | "rejected" | "suspended";
  cacNumber: string | null;
  email: string | null;
  phone: string | null;
  authorisedPerson: string | null;
  createdAt: string;
}

export type OrgDocumentType = "registration" | "licence" | "representative_id";

export interface OrgDocumentView {
  type: OrgDocumentType;
  /** Needed before this kind of organisation can submit */
  required: boolean;
  file: { name: string; mimeType: string; size: number; uploadedAt: string } | null;
}

export interface OrgVerificationView {
  status: OrgProfileView["status"];
  /** Set while Karevo is reviewing; the documents can't change */
  submittedAt: string | null;
  /** What Karevo asked the organisation to fix */
  reviewMessage: string | null;
  documents: OrgDocumentView[];
}

export interface OrgMeView {
  member: MemberView;
  org: OrgProfileView;
}

export interface PatientRef {
  karevoId: string;
  name: string;
}

export interface VisitView {
  visitId: string;
  patient: PatientRef;
  expiresAt: string;
}

export interface OrgAuthResponse {
  accessToken: string;
  expiresIn: number;
  me: OrgMeView;
  /** Set when sign-in used a backup code */
  backupCodesLeft?: number;
}

/** Sign-in answers this when the staff member has two-factor on. */
export interface OrgTwoFactorChallenge {
  mfaRequired: true;
  challengeToken: string;
}

export interface OrgTwoFactorSetup {
  setupUri: string;
  secret: string;
}

export type ShareCategory = "id" | "blood" | "allergies" | "vaccines" | "scripts" | "certificates" | "clinical" | "full";

export interface PatientLookupView extends PatientRef {
  /** Scopes covered by this organisation's active consents */
  activeScopes: ShareCategory[];
  /** End of this organisation's current visit grant, if any */
  visitExpiresAt: string | null;
}

/** One filled field of a template record, with its label (D-40). */
export interface RecordFieldValue {
  key: string;
  label: string;
  section: string;
  value: string;
}

export interface RecordAttachmentView {
  name: string;
  mimeType: string;
  size: number;
}

export interface TemplateField {
  key: string;
  label: string;
  kind: "text" | "longtext" | "date" | "choice";
  section: string;
  required?: boolean;
  options?: string[];
  hint?: string;
}

export interface RecordTemplate {
  /** Only on templates your organisation built itself */
  id?: string;
  key: string;
  name: string;
  description: string;
  type: string;
  category: ShareCategory;
  fields: TemplateField[];
}

export interface OrgRecordView {
  template: { key: string; name: string } | null;
  fields: RecordFieldValue[] | null;
  attachment: RecordAttachmentView | null;
  id: string;
  title: string | null;
  type: string;
  category: ShareCategory;
  issuedBy: { id: string; name: string; kind?: OrgKind };
  issuedDate: string;
  summary: string;
  details: string;
  notes: string | null;
  /** The staff member who wrote it; null when their account was removed. */
  recordedBy?: string | null;
  receivedAt: string;
}

export interface PatientRecordsView {
  patient: PatientRef;
  via: "consent" | "visit";
  records: OrgRecordView[];
}

export interface UploadedRecordView {
  id: string;
  title: string | null;
  type: string;
  category: ShareCategory;
  patient: PatientRef;
  uploadedBy: { id: string; name: string } | null;
  issuedDate: string;
  receivedAt: string;
}

/**
 * Record types staff can upload, with the category the API files them under.
 * Type names match the patient app's icons.
 */
export const RECORD_TYPE_OPTIONS: { type: string; category: ShareCategory }[] = [
  { type: "Blood Test Result", category: "blood" },
  { type: "Vaccination History", category: "vaccines" },
  { type: "Prescription", category: "scripts" },
  { type: "Allergy Record", category: "allergies" },
  { type: "Medical Certificate", category: "certificates" },
  { type: "Medical Record", category: "clinical" },
  { type: "General Check-up", category: "clinical" },
  { type: "Record Release Form", category: "clinical" },
  { type: "Patient Information Form", category: "clinical" },
];

export const CATEGORY_LABEL: Record<ShareCategory, string> = {
  id: "Identity",
  blood: "Lab results",
  allergies: "Allergies",
  vaccines: "Immunization records",
  scripts: "Prescriptions",
  certificates: "Certificates",
  clinical: "Clinical notes & forms",
  full: "Full medical history",
};

export type ConsentStatus = "pending" | "active" | "declined" | "revoked" | "expired";

export interface OrgConsentView {
  id: string;
  patient: PatientRef;
  scope: ShareCategory[];
  purpose: string;
  status: ConsentStatus;
  requestedDays: number;
  requestedAt: string;
  requestedBy: { id: string; name: string } | null;
  grantedDays: number | null;
  expiresAt: string | null;
  resolvedAt: string | null;
  /** Patient's note when declining or revoking */
  note: string | null;
}

/** Categories an organisation can ask a patient to share. */
export const REQUESTABLE_CATEGORIES: ShareCategory[] = [
  "blood",
  "vaccines",
  "scripts",
  "allergies",
  "certificates",
  "clinical",
  "full",
];

export const CONSENT_DAYS = [7, 30, 90] as const;

export interface OrgSummaryView {
  pendingRequests: number;
  activeConsents: number;
  declinedRequests: number;
  recordsUploaded: number;
  activeVisits: number;
}

export interface OrgActivityView {
  id: string;
  action: string;
  description: string;
  status: "pending" | "approved" | "declined" | "viewed" | "info" | string;
  member: { id: string; name: string } | null;
  occurredAt: string;
}

/** Shape the shared ActivityLogItem expects. "info" rows render as "viewed". */
export function toActivityItem(a: OrgActivityView) {
  const status = (["pending", "approved", "declined", "viewed"].includes(a.status) ? a.status : "viewed") as
    | "pending"
    | "approved"
    | "declined"
    | "viewed";
  return {
    id: a.id,
    action: a.action,
    description: a.member ? `${a.description} · ${a.member.name}` : a.description,
    timestamp: a.occurredAt,
    status,
  };
}

export interface InviteResult {
  member: MemberView;
  /** When the emailed link stops working. The link itself only goes to the invitee's inbox. */
  inviteExpiresAt: string;
}

export const ORG_KIND_LABEL: Record<OrgKind, string> = {
  hospital: "Hospital",
  clinic: "Clinic",
  lab: "Laboratory",
  pharmacy: "Pharmacy",
  insurer: "Insurer",
  school: "School",
  employer: "Employer",
  other: "Other",
};

// ---------- Help & support, announcements and terms ----------

export type TicketStatus = "open" | "waiting" | "resolved" | "closed";

export interface TicketSummary {
  id: string;
  /** Shown as "#1042" */
  ref: number;
  subject: string;
  status: TicketStatus;
  lastMessageAt: string;
  createdAt: string;
}

export interface Ticket extends TicketSummary {
  messages: { id: string; from: "you" | "karevo"; body: string; createdAt: string }[];
}

export interface ActiveBroadcast {
  id: string;
  title: string;
  body: string;
  createdAt: string;
}

export interface LegalVersion {
  id: string;
  document: "terms" | "privacy";
  version: string;
  summary: string;
  body: string;
  publishedAt: string;
  acceptedAt: string | null;
}
