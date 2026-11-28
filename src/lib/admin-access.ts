/**
 * Admin allowlist helper. Pure functions only (no node-only imports) so it is
 * safe to use from the proxy, server components, and client components.
 *
 * Configure with ADMIN_EMAILS (comma-separated, case-insensitive).
 * When unset or empty, falls back to DEFAULT_ADMIN_EMAIL.
 */
export const DEFAULT_ADMIN_EMAIL = "convergeozambia@gmail.com";

export function getAdminEmails(raw: string | undefined = process.env.ADMIN_EMAILS): string[] {
  const list = (raw ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return list.length > 0 ? list : [DEFAULT_ADMIN_EMAIL];
}

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return getAdminEmails().includes(email.trim().toLowerCase());
}

export const UNAUTHORIZED_LOGIN_PATH = "/admin/login?error=unauthorized";
