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

  const statusConfig: Record<string, { label: string; bg: string; text: string; border: string }> = {
    pending: { label: "Pending", bg: "bg-surface", text: "text-muted", border: "border-hairline" },
    awaiting_payment: { label: "Awaiting payment", bg: "bg-gold/10", text: "text-gold-dim", border: "border-gold/30" },
    paid: { label: "Paid", bg: "bg-crimson/10", text: "text-crimson", border: "border-crimson/30" },
    cancelled: { label: "Cancelled", bg: "bg-surface", text: "text-muted", border: "border-hairline" },
    refunded: { label: "Refunded", bg: "bg-surface", text: "text-muted", border: "border-hairline" },
    completed: { label: "Completed", bg: "bg-surface", text: "text-muted", border: "border-hairline" },
  };

  return (
    <main className="min-h-screen px-4 py-8">
      <div className="container">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="font-serif font-semibold text-ink mb-2 leading-none">
              Admin dashboard
            </h1>
            <p className="section-desc">Manage leads and bookings.</p>
          </div>
          <div className="flex gap-3">
            <a href="/api/admin/exports/bookings">
              <Button variant="outline" size="sm">Export CSV</Button>
            </a>
            <form action={logout} style={{ display: "contents" }}>
              <Button variant="ghost" size="sm">Sign out</Button>
            </form>
          </div>
        </div>

        <div className="grid gap-6 mb-10">
          <div className="p-8 rounded border-hairline bg-surface">
            <p className="text-4xl font-serif font-bold text-ink">{bookings?.length || 0}</p>
            <p className="text-xs text-muted uppercase tracking-widest">Total bookings</p>
          </div>
          <div className="p-8 rounded border-hairline bg-surface">
            <p className="text-4xl font-serif font-bold text-gold">{bookings?.filter((b) => b.status === "paid").length || 0}</p>
            <p className="text-xs text-muted uppercase tracking-widest">Paid bookings</p>
          </div>
          <div className="p-8 rounded border-hairline bg-surface">
            <p className="text-4xl font-serif font-bold text-ink">{leads?.length || 0}</p>
            <p className="text-xs text-muted uppercase tracking-widest">Total leads</p>
          </div>
        </div>

        <section className="rounded border-hairline bg-surface overflow-hidden">
          <div className="p-8 border-b border-hairline/50 flex flex-col sm:flex-row gap-4">
            <Input placeholder="Search name, email, or service" className="w-full sm:w-80" />
            <select className="rounded border border-hairline bg-surface text-ink px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-crimson">
              <option>All statuses</option>
              {statuses.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-hairline/50 text-muted">
                  <th className="p-4">Client</th>
                  <th className="p-4">Service</th>
                  <th className="p-4">Scheduled</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Admin notes</th>
                  <th className="p-4">Payment</th>
                </tr>
              </thead>
              <tbody>
                {(bookings || []).map((booking) => {
                  const lead = (booking as any).leads;
                  const config = statusConfig[booking.status] || statusConfig.pending;
                  return (
                    <tr
                      key={booking.id}
                      className="border-b border-hairline/30 hover:bg-surface-hover transition-colors"
                    >
                      <td className="p-4">
                        <div className="font-medium text-ink">{lead?.name || "—"}</div>
                        <div className="text-xs text-muted">{lead?.email || "—"}</div>
                      </td>
                      <td className="p-4 text-ink">{booking.service_key}</td>
                      <td className="p-4 text-xs text-muted">
                        {booking.scheduled_at || "—"}
                      </td>
                      <td className="p-4">
                        <form
                          action={updateBookingStatus as any}
                          className="space-y-1"
                        >
                          <input type="hidden" name="booking_id" value={booking.id} />
                          <select
                            name="status"
                            defaultValue={booking.status}
                            className="w-full rounded border border-hairline bg-surface text-ink px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-crimson"
                          >
                            {statuses.map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                          <button
                            type="submit"
                            className="text-[10px] text-crimson underline underline-offset-2 hover:text-crimson/80 transition-colors"
                          >
                            Save
                          </button>
                        </form>
                      </td>
                      <td className="p-4 text-ink">
                        ${(booking.price_cents / 100).toFixed(2)}
                      </td>
                      <td className="p-4">
                        <form action={addAdminNotes as any} className="space-y-1">
                          <input type="hidden" name="booking_id" value={booking.id} />
                          <textarea
                            name="notes"
                            defaultValue={booking.admin_notes || ""}
                            className="w-full rounded border border-hairline bg-surface text-ink px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-crimson"
                          />
                          <button
                            type="submit"
                            className="text-[10px] text-crimson underline underline-offset-2 hover:text-crimson/80 transition-colors"
                          >
                            Save
                          </button>
                        </form>
                      </td>
                      <td className="p-4">
                        <span
                          className={`text-xs font-medium rounded border px-3 py-1 ${config.bg} ${config.text} ${config.border}`}
                        >
                          {config.label}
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
