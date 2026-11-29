"use server";

import { createSupabaseServiceRole } from "@/lib/supabase/server";

export async function updateBookingStatus(formData: FormData) {
  "use server";
  const bookingId = String(formData.get("booking_id") || "");
  const status = String(formData.get("status") || "");
  if (!bookingId || !status) return { error: "Missing fields" };

  const supabase = createSupabaseServiceRole();
  const { error } = await supabase
    .from("bookings")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", bookingId);
  if (error) throw error;
  return { ok: true };
}

export async function addAdminNotes(formData: FormData) {
  "use server";
  const bookingId = String(formData.get("booking_id") || "");
  const notes = String(formData.get("notes") || "");
  if (!bookingId) return { error: "Missing booking id" };

  const supabase = createSupabaseServiceRole();
  const { error } = await supabase
    .from("bookings")
    .update({ admin_notes: notes, updated_at: new Date().toISOString() })
    .eq("id", bookingId);
  if (error) throw error;
  return { ok: true };
}
