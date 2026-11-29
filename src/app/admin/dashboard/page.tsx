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
    pending: { label: "Pending", bg: "bg-surface", text: "text-foreground-dim", border: "border-ink-border/40" },
    awaiting_payment: { label: "Awaiting payment", bg: "bg-gold/10", text: "text-gold-dim", border: "border-gold/30" },
    paid: { label: "Paid", bg: "bg-crimson/10", text: "text-crimson", border: "border-crimson/30" },
    cancelled: { label: "Cancelled", bg: "bg-surface", text: "text-foreground-dim", border: "border-ink-border/40" },
    refunded: { label: "Refunded", bg: "bg-surface", text: "text-foreground-dim", border: "border-ink-border/40" },
    completed: { label: "Completed", bg: "bg-surface", text: "text-foreground-dim", border: "border-ink-border/40" },
  };

  return (
    <main className="min-h-screen px-4 py-8">
      <div className="container">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-4xl md:text-5xl font-serif font-semibold text-foreground">
              Admin dashboard
            </h1>
            <p className="text-lg text-foreground-muted">Manage leads and bookings.</p>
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
          <div className="p-6 rounded-2xl border border-ink-border bg-surface">
            <p className="text-4xl font-serif font-bold text-foreground">{bookings?.length || 0}</p>
            <p className="text-xs text-foreground-dim uppercase tracking-widest">Total bookings</p>
          </div>
          <div className="p-6 rounded-2xl border border-ink-border bg-surface">
            <p className="text-4xl font-serif font-bold text-gold">{bookings?.filter((b) => b.status === "paid").length || 0}</p>
            <p className="text-xs text-foreground-dim uppercase tracking-widest">Paid bookings</p>
          </div>
          <div className="p-6 rounded-2xl border border-ink-border bg-surface">
            <p className="text-4xl font-serif font-bold text-foreground">{leads?.length || 0}</p>
            <p className="text-xs text-foreground-dim uppercase tracking-widest">Total leads</p>
          </div>
        </div>

        <section className="rounded-2xl border border-ink-border bg-surface overflow-hidden">
          <div className="p-6 border-b border-ink-border/40 flex flex-col sm:flex-row gap-4">
            <Input placeholder="Search name, email, or service" className="w-full sm:w-72" />
            <select className="rounded-lg border border-ink-border bg-surface text-foreground px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-crimson">
              <option>All statuses</option>
              {statuses.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-ink-border/40 text-foreground-dim">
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
                      className="border-b border-ink-border/30 hover:bg-surface-hover transition-colors"
                    >
                      <td className="p-4">
                        <div className="font-medium text-foreground">{lead?.name || "—"}</div>
                        <div className="text-xs text-foreground-dim">{lead?.email || "—"}</div>
                      </td>
                      <td className="p-4 text-foreground">{booking.service_key}</td>
                      <td className="p-4 text-xs text-foreground-dim">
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
                            className="w-full rounded-lg border border-ink-border bg-surface text-foreground px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-crimson"
                          >
                            {statuses.map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                          <button
                            type="submit"
                            className="text-[10px] text-crimson/70 underline underline-offset-2 hover:text-crimson transition-colors"
                          >
                            Save
                          </button>
                        </form>
                      </td>
                      <td className="p-4 text-foreground">
                        ${(booking.price_cents / 100).toFixed(2)}
                      </td>
                      <td className="p-4">
                        <form action={addAdminNotes as any} className="space-y-1">
                          <input type="hidden" name="booking_id" value={booking.id} />
                          <textarea
                            name="notes"
                            defaultValue={booking.admin_notes || ""}
                            className="w-full rounded-lg border border-ink-border bg-surface text-foreground px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-crimson"
                          />
                          <button
                            type="submit"
                            className="text-[10px] text-crimson/70 underline underline-offset-2 hover:text-crimson transition-colors"
                          >
                            Save
                          </button>
                        </form>
                      </td>
                      <td className="p-4">
                        <span
                          className={`text-xs font-medium rounded-lg px-3 py-1 ${config.bg} ${config.text} ${config.border}`}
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
