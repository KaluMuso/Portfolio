import { LiveRefresh } from "@/components/admin/LiveRefresh";
import { AdminShell } from "@/components/admin/AdminShell";
import { WaitlistTable, type WaitlistEntry } from "@/components/admin/WaitlistTable";
import { requireAdminUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";

async function loadEntries(): Promise<WaitlistEntry[]> {
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("waitlist")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      console.error("waitlist load error:", error);
      return [];
    }
    return (data as WaitlistEntry[] | null) ?? [];
  } catch (err) {
    console.error("waitlist load failed:", err);
    return [];
  }
}

/** Server render time, read outside the component body to keep it pure. */
function renderStamp() {
  return Date.now();
}

export const dynamic = "force-dynamic";

export default async function AdminWaitlistPage() {
  const user = await requireAdminUser();
  const entries = await loadEntries();

  return (
    <AdminShell
      title="Waitlist"
      subtitle={`${entries.length} Convergeo signups`}
      email={user.email ?? ""}
    >
      <LiveRefresh renderedAt={renderStamp()} />
      <WaitlistTable entries={entries} />
    </AdminShell>
  );
}
