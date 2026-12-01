import { getSession } from "@/lib/auth";
import { createSupabaseServiceRole } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET() {
  const session = await getSession();
  if (!session) {
    return new Response("Unauthorized", { status: 401 });
  }

  const supabase = createSupabaseServiceRole();
  const { data: bookings } = await supabase
    .from("bookings")
    .select("*, leads(*)")
    .order("created_at", { ascending: false });

  const rows = (bookings || []).map((b) => {
    const lead = (b as { leads?: { name?: string | null; email?: string | null; phone?: string | null } }).leads;
    return [
      b.id,
      lead?.name || "",
      lead?.email || "",
      lead?.phone || "",
      b.service_key,
      b.price_cents / 100,
      b.status,
      b.scheduled_at || "",
      b.timezone || "",
      b.external_id || "",
      b.provider || "",
      b.status,
      b.paid_at || "",
      b.created_at,
    ];
  });

  const header = [
    "booking_id",
    "client_name",
    "client_email",
    "client_phone",
    "service",
    "price_usd",
    "status",
    "provider",
    "external_id",
    "paid_at",
    "scheduled_at",
    "timezone",
    "created_at",
  ];

  const csv = [header, ...rows]
    .map((r) => r.map((v) => JSON.stringify(String(v ?? ""))).join(","))
    .join("\n");

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": 'attachment; filename="bookings.csv"',
    },
  });
}
