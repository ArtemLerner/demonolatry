"use server";

import { createSupabaseServiceRole } from "@/lib/supabase/server";
import { sanitizeText } from "@/lib/validation";

export type AllowedBookingStatus =
  | "pending"
  | "awaiting_payment"
  | "paid"
  | "completed"
  | "cancelled"
  | "refunded";

const ALLOWED_STATUSES: Record<string, AllowedBookingStatus> = {
  pending: "pending",
  awaiting_payment: "awaiting_payment",
  paid: "paid",
  completed: "completed",
  cancelled: "cancelled",
  refunded: "refunded",
};

export async function updateBookingStatus(formData: FormData) {
  "use server";
  const bookingId = String(formData.get("booking_id") || "");
  const status = String(formData.get("status") || "");

  if (!bookingId || !status) return { error: "Missing fields" };

  const normalized = ALLOWED_STATUSES[status];
  if (!normalized) {
    return { error: "Invalid status value" };
  }

  const supabase = createSupabaseServiceRole();
  const { error } = await supabase
    .from("bookings")
    .update({ status: normalized, updated_at: new Date().toISOString() })
    .eq("id", bookingId);
  if (error) throw error;
  return { ok: true };
}

export async function addAdminNotes(formData: FormData) {
  "use server";
  const bookingId = String(formData.get("booking_id") || "");
  const notes = String(formData.get("notes") || "");
  if (!bookingId) return { error: "Missing booking id" };

  // Sanitize admin notes to prevent XSS (stored text is rendered in admin UI).
  const safeNotes = sanitizeText(notes);

  const supabase = createSupabaseServiceRole();
  const { error } = await supabase
    .from("bookings")
    .update({ admin_notes: safeNotes, updated_at: new Date().toISOString() })
    .eq("id", bookingId);
  if (error) throw error;
  return { ok: true };
}
