/** Inboxes we can open for someone waiting for an email from us. */
const INBOXES: { domains: RegExp; url: string }[] = [
  { domains: /^(gmail|googlemail)\.com$/, url: "https://mail.google.com/mail/" },
  { domains: /^(outlook|hotmail|live|msn)\.(com|co\.uk)$/, url: "https://outlook.live.com/mail/" },
  { domains: /^(yahoo|ymail|rocketmail)\.(com|co\.uk)$/, url: "https://mail.yahoo.com/" },
  { domains: /^(icloud|me|mac)\.com$/, url: "https://www.icloud.com/mail" },
  { domains: /^(proton\.me|protonmail\.com)$/, url: "https://mail.proton.me/" },
];

/** Where the address's inbox is, or null for providers we don't know. Never built from what was typed. */
export function inboxUrl(email: string): string | null {
  const domain = email.trim().toLowerCase().split("@").pop() ?? "";
  return INBOXES.find((i) => i.domains.test(domain))?.url ?? null;
}
