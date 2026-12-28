import { NextRequest } from "next/server";
import { jsonNoStore, requireAdminSession } from "@/lib/admin-auth";
import { getEmailConfigStatus, sendSuggestionNotification } from "@/lib/email";
import { getSupabaseAdminClient, isUuid } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const ALLOWED_SUGGESTION_STATUSES = new Set(["pending", "approved", "rejected", "duplicate"]);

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

  const { data, error } = await supabase
    .from("suggestions")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) {
    return jsonNoStore({ error: error.message }, { status: 500 });
  }

  return jsonNoStore({
    configured: true,
    suggestions: data || [],
    emailConfig: getEmailConfigStatus(),
  });
}

export async function POST(req: NextRequest) {
  const denied = requireAdminSession(req);
  if (denied) return denied;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonNoStore({ error: "Invalid request payload." }, { status: 400 });
  }

  const action =
    body && typeof body === "object" && !Array.isArray(body)
      ? (body as Record<string, unknown>).action
      : null;

  if (action !== "test_email") {
    return jsonNoStore({ error: "Unsupported action." }, { status: 400 });
  }

  const emailStatus = getEmailConfigStatus();
  if (!emailStatus.configured) {
    return jsonNoStore(
      {
        delivered: false,
        error: "RESEND_API_KEY is not configured in environment variables yet.",
        emailConfig: emailStatus,
      },
      { status: 400 }
    );
  }

  const result = await sendSuggestionNotification({
    name: "Test Notification · Spot the Event",
    is_free: true,
    url: "https://spot-the-event.vercel.app/suggest",
    date_text: "Test Dispatch",
    organizer: "Spot the Event Admin",
    college: "Venlix Test",
    contact: emailStatus.recipient,
  });

  if (!result.delivered) {
    return jsonNoStore(
      {
        delivered: false,
        error: "Email provider rejected the test email. Check RESEND_API_KEY and recipient email.",
        emailConfig: emailStatus,
      },
      { status: 502 }
    );
  }

  return jsonNoStore({
    delivered: true,
    recipient: emailStatus.recipient,
    emailConfig: emailStatus,
  });
}

export async function PATCH(req: NextRequest) {
  const denied = requireAdminSession(req);
  if (denied) return denied;

  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return jsonNoStore(
      { error: "Supabase Secret Key (SUPABASE_SERVICE_ROLE_KEY) is not configured on the server." },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonNoStore({ error: "Invalid request payload." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return jsonNoStore({ error: "Invalid payload." }, { status: 400 });
  }

  const { id, status } = body as Record<string, unknown>;
  if (!isUuid(id) || typeof status !== "string" || !ALLOWED_SUGGESTION_STATUSES.has(status)) {
    return jsonNoStore({ error: "Valid suggestion id and status are required." }, { status: 400 });
  }

  const { error } = await supabase.from("suggestions").update({ status }).eq("id", id);
  if (error) {
    return jsonNoStore({ error: error.message }, { status: 500 });
  }

  return jsonNoStore({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const denied = requireAdminSession(req);
  if (denied) return denied;

  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return jsonNoStore(
      { error: "Supabase Secret Key (SUPABASE_SERVICE_ROLE_KEY) is not configured on the server." },
      { status: 503 }
    );
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id")?.trim();
  if (!isUuid(id)) {
    return jsonNoStore({ error: "Valid suggestion id is required." }, { status: 400 });
  }

  const { error } = await supabase.from("suggestions").delete().eq("id", id);
  if (error) {
    return jsonNoStore({ error: error.message }, { status: 500 });
  }

  return jsonNoStore({ deleted: true });
}
