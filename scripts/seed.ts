import { createClient } from "@supabase/supabase-js";
import { hash } from "bcryptjs";

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

async function main() {
  console.log("Seeding demo data...");

  // 1. Demo leads
  const leads = [
    { email: "alice@example.com", name: "Alice Moon", source: "booking", consent_given: true },
    { email: "bob@example.com", name: "Bob Rivers", source: "newsletter", consent_given: true },
    { email: "carol@example.com", name: "Carol Veil", source: "booking", consent_given: false },
  ];

  const { data: insertedLeads, error: leadsError } = await supabase
    .from("leads")
    .insert(leads)
    .select();

  if (leadsError) throw leadsError;
  console.log(`Inserted ${insertedLeads?.length} leads`);

  // 2. Demo bookings
  const bookings = [
    {
      lead_id: insertedLeads?.[0]?.id,
      service_key: "consultation",
      price_cents: 7500,
      status: "paid",
      scheduled_at: new Date(Date.now() + 86400000).toISOString(),
      timezone: "America/New_York",
      message: "Looking for guidance on a new working.",
      external_id: "inv_demo_1",
      provider: "manual",
      paid_at: new Date(Date.now() + 86400000).toISOString(),
    },
    {
      lead_id: insertedLeads?.[1]?.id,
      service_key: "deep_reading",
      price_cents: 18000,
      status: "pending",
      scheduled_at: new Date(Date.now() + 172800000).toISOString(),
      timezone: "America/New_York",
      message: "Deep reading for a crossroads working.",
    },
  ];

  const { data: insertedBookings, error: bookingsError } = await supabase
    .from("bookings")
    .insert(bookings)
    .select();

  if (bookingsError) throw bookingsError;
  console.log(`Inserted ${insertedBookings?.length} bookings`);

  // 3. Demo admin user (change the password in production!)
  const passwordHash = await hash("admin123", 10);
  const { error: adminError } = await supabase.from("admin_users").insert([
    {
      email: "admin@example.com",
      password_hash: passwordHash,
      role: "admin",
    },
  ]);

  if (adminError) throw adminError;
  console.log("Inserted demo admin user (admin@example.com / admin123)");

  console.log("Seed complete.");
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
