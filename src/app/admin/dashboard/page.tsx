import { requireAdmin } from "@/lib/auth";
import { createSupabaseServiceRole } from "@/lib/supabase/server";
import { updateBookingStatus, addAdminNotes } from "@/actions/admin-bookings";
import { logout } from "@/actions/admin";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  await requireAdmin();

  const supabase = createSupabaseServiceRole();

  const { data: bookings } = await supabase
    .from("bookings")
    .select("*, leads(*)")
    .order("created_at", { ascending: false });

  const { data: leads } = await supabase
    .from("leads")
    .select("*")
    .order("created_at", { ascending: false });

  const statuses = ["pending", "awaiting_payment", "paid", "cancelled", "refunded", "completed"] as const;

  return (
    <main className="min-h-screen px-4 py-6">
      <div className="container">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-serif font-semibold">Admin dashboard</h1>
            <p className="text-ink-muted text-sm">Manage leads and bookings.</p>
          </div>
          <div className="flex gap-2">
            <a href="/api/admin/exports/bookings">
              <Button variant="outline" size="sm">Export CSV</Button>
            </a>
            <form action={logout} style={{ display: "contents" }}>
              <Button variant="ghost" size="sm">Sign out</Button>
            </form>
          </div>
        </div>

        <div className="grid gap-4 mb-6">
          <div className="bg-ink-card p-4 rounded-xl border border-ink-border">
            <p className="text-2xl font-serif font-bold">{bookings?.length || 0}</p>
            <p className="text-xs text-ink-muted">Total bookings</p>
          </div>
          <div className="bg-ink-card p-4 rounded-xl border border-ink-border">
            <p className="text-2xl font-serif font-bold text-gold">
              {bookings?.filter((b) => b.status === "paid").length || 0}
            </p>
            <p className="text-xs text-ink-muted">Paid bookings</p>
          </div>
          <div className="bg-ink-card p-4 rounded-xl border border-ink-border">
            <p className="text-2xl font-serif font-bold">{leads?.length || 0}</p>
            <p className="text-xs text-ink-muted">Total leads</p>
          </div>
        </div>

        <section className="rounded-xl border border-ink-border bg-ink-card overflow-hidden">
          <div className="p-4 border-b border-ink-border/50 flex flex-col sm:flex-row gap-4">
            <Input placeholder="Search name, email, or service" className="w-full sm:w-72" />
            <select className="rounded-md border border-ink-border bg-ink-bg text-foreground px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-crimson">
              <option>All statuses</option>
              {statuses.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-ink-border/50 text-ink-muted">
                  <th className="p-3">Client</th>
                  <th className="p-3">Service</th>
                  <th className="p-3">Scheduled</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Price</th>
                  <th className="p-3">Admin notes</th>
                  <th className="p-3">Payment</th>
                </tr>
              </thead>
              <tbody>
                {(bookings || []).map((booking) => {
                  const lead = (booking as any).leads;
                  return (
                    <tr
                      key={booking.id}
                      className="border-b border-ink-border/50"
                    >
                      <td className="p-3">
                        <div className="font-medium">{lead?.name || "—"}</div>
                        <div className="text-xs text-ink-muted">
                          {lead?.email || "—"}
                        </div>
                      </td>
                      <td className="p-3">{booking.service_key}</td>
                      <td className="p-3 text-xs text-ink-muted">
                        {booking.scheduled_at || "—"}
                      </td>
                      <td className="p-3">
                        <form
                          action={updateBookingStatus as any}
                          className="space-y-1"
                        >
                          <input type="hidden" name="booking_id" value={booking.id} />
                          <select
                            name="status"
                            defaultValue={booking.status}
                            className="w-full rounded border border-ink-border bg-ink-bg text-foreground px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-crimson"
                          >
                            {statuses.map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                          <button
                            type="submit"
                            className="text-[10px] text-crimson/70 underline hover:text-crimson"
                          >
                            Save
                          </button>
                        </form>
                      </td>
                      <td className="p-3">
                        ${(booking.price_cents / 100).toFixed(2)}
                      </td>
                      <td className="p-3">
                        <form action={addAdminNotes as any} className="space-y-1">
                          <input type="hidden" name="booking_id" value={booking.id} />
                          <textarea
                            name="notes"
                            defaultValue={booking.admin_notes || ""}
                            className="w-full rounded border border-ink-border bg-ink-bg text-foreground px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-crimson"
                          />
                          <button
                            type="submit"
                            className="text-[10px] text-crimson/70 underline hover:text-crimson"
                          >
                            Save
                          </button>
                        </form>
                      </td>
                      <td className="p-3">
                        <span
                          className={`text-xs font-medium rounded-full px-2 py-0.5 ${
                            booking.status === "paid"
                              ? "bg-crimson/10 text-crimson border border-crimson/20"
                              : booking.status === "awaiting_payment"
                              ? "bg-gold/10 text-gold/80 border border-gold/20"
                              : "bg-ink-bg text-ink-muted border border-ink-border/50"
                          }`}
                        >
                          {booking.status.replace("_", " ")}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
