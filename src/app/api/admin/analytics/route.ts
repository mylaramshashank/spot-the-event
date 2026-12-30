import { NextRequest } from "next/server";
import { jsonNoStore, requireAdminSession } from "@/lib/admin-auth";
import {
  computeClickAnalytics,
  fetchAllClickEventsServer,
  getSupabaseAdminClient,
  normalizeEventRow,
} from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const denied = requireAdminSession(req);
  if (denied) return denied;

  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return jsonNoStore(
      { error: "Supabase Secret Key (SUPABASE_SERVICE_ROLE_KEY) is not configured on the server.", configured: false },
      { status: 503 }
    );
  }

  const [clicksRes, eventsRes] = await Promise.all([
    fetchAllClickEventsServer(supabase),
    supabase.from("events").select("*"),
  ]);

  if (clicksRes.error) {
    return jsonNoStore({ error: clicksRes.error }, { status: 500 });
  }

  const events = (eventsRes.data || []).map((row) => normalizeEventRow(row as Record<string, unknown>));

  return jsonNoStore({
    configured: true,
    analytics: computeClickAnalytics(clicksRes.data, events),
  });
}

export async function DELETE(req: NextRequest) {
  const denied = requireAdminSession(req);
  if (denied) return denied;

  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return jsonNoStore(
      { error: "Supabase Secret Key is not configured.", configured: false },
      { status: 503 }
    );
  }

  const { error, count } = await supabase
    .from("click_events")
    .delete({ count: "exact" })
    .not("id", "is", null);

  if (error) {
    return jsonNoStore({ error: error.message }, { status: 500 });
  }

  return jsonNoStore({
    ok: true,
    deletedCount: count ?? 0,
  });
}
