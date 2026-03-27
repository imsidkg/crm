/**
 * Derives a human-readable company label from an email address domain.
 * Example: team@moonshot.ai → "Moonshot", info@acme-corp.com → "Acme Corp"
 */

const SKIP_SUBDOMAIN_LABELS = new Set([
  "mail",
  "www",
  "smtp",
  "email",
  "connect",
  "info",
  "noreply",
  "no-reply",
  "notifications",
  "team",
  "support",
  "sales",
  "hello",
]);

/** Consumer domains → display name (title case). */
const PUBLIC_MAIL_DISPLAY: Record<string, string> = {
  "gmail.com": "Gmail",
  "googlemail.com": "Gmail",
  "yahoo.com": "Yahoo",
  "yahoo.co.in": "Yahoo",
  "hotmail.com": "Hotmail",
  "outlook.com": "Outlook",
  "live.com": "Live",
  "icloud.com": "iCloud",
  "proton.me": "Proton",
  "protonmail.com": "Proton",
  "msn.com": "Msn",
};

function extractHost(email: string): string | null {
  const cleaned = email.replace(/[<>]/g, "").trim();
  const at = cleaned.lastIndexOf("@");
  if (at < 0 || at === cleaned.length - 1) return null;
  return cleaned.slice(at + 1).toLowerCase().trim();
}

/** Second-level (or meaningful) label from hostname parts. */
function registrableLabel(parts: string[]): string {
  if (parts.length === 0) return "";
  const first = parts[0];
  if (parts.length === 1) return first ?? "";

  const last = parts[parts.length - 1] ?? "";
  const secondLast = parts[parts.length - 2] ?? "";

  // e.g. foo.co.uk → foo
  if (last === "uk" && secondLast === "co" && parts.length >= 3) {
    return parts[parts.length - 3] ?? "";
  }
  if (last === "au" && secondLast === "com" && parts.length >= 3) {
    return parts[parts.length - 3] ?? "";
  }

  let sld = parts[parts.length - 2] ?? "";
  if (SKIP_SUBDOMAIN_LABELS.has(sld) && parts.length >= 3) {
    sld = parts[parts.length - 3] ?? "";
  }
  return sld;
}

/**
 * Capitalize first character of the string; lowercase the rest (single token).
 * For multi-word strings (after splitting), title-case each word.
 */
export function capitalizeCompanyLabel(raw: string): string {
  const words = raw.split(/[\s_-]+/).filter(Boolean);
  if (words.length === 0) return raw;
  return words
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

/**
 * Returns a display company name from the sender email's domain, or null if unknown.
 */
export function companyNameFromEmail(email: string): string | null {
  const host = extractHost(email);
  if (!host) return null;

  const direct = PUBLIC_MAIL_DISPLAY[host];
  if (direct) return direct;

  const parts = host.split(".").filter(Boolean);
  if (parts.length < 2) return capitalizeCompanyLabel(parts[0] ?? "");

  const label = registrableLabel(parts);
  if (!label) return null;

  // Insert spaces before capitals for camelCase: moonShot → moon Shot
  const spaced = label.replace(/([a-z])([A-Z])/g, "$1 $2");
  return capitalizeCompanyLabel(spaced);
}
