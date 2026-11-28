import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isAdminEmail, UNAUTHORIZED_LOGIN_PATH } from "@/lib/admin-access";

/**
 * Call at the top of any admin server component / route handler.
 * Redirects to /admin/login if no valid Supabase session exists, and signs
 * out + redirects to /admin/login?error=unauthorized if the signed-in user is
 * not on the ADMIN_EMAILS allowlist.
 * Returns the authenticated user object on success.
 */
export async function requireAdminUser() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  if (!isAdminEmail(user.email)) {
    try {
      await supabase.auth.signOut();
    } catch {
      // Best effort; the proxy also clears the session on the next request.
    }
    redirect(UNAUTHORIZED_LOGIN_PATH);
  }
  return user;
}
