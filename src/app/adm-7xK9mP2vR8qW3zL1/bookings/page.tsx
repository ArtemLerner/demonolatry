import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseServiceRole } from "@/lib/supabase/server";
import { updateBookingStatus, addAdminNotes } from "@/actions/admin-bookings";
import { logout } from "@/actions/admin";
import { Button } from "@/components/ui/button";

interface BookingRow {
  id: string;
  client_name: string;
  client_email: string;
  client_phone: string | null;
  service_key: string;
  scheduled_at: string | null;
  timezone: string | null;
  price_cents: number;
  status: string;
  admin_notes: string | null;
  provider: string | null;
  payment_status: string | null;
  created_at: string;
  message: string | null;
}

const statusConfig: Record<string, { label: string; color: string }> = {
  pending: { label: "Ожидает", color: "text-muted" },
  awaiting_payment: { label: "Ожидает оплату", color: "text-gold-dim" },
  paid: { label: "Оплачено", color: "text-crimson" },
  cancelled: { label: "Отменено", color: "text-muted" },
  refunded: { label: "Возвращено", color: "text-muted" },
  completed: { label: "Завершено", color: "text-gold" },
};

const serviceLabels: Record<string, string> = {
  consultation: "Консультация",
  diagnostics: "Диагностика",
  ritual_sphere: "Ритуал: Сфера жизни",
  cleanse: "Очистка",
  quick_money: "Быстрые деньги",
};

export const dynamic = "force-dynamic";

export default async function AdminBookings() {
  await requireAdmin();

  const supabase = createSupabaseServiceRole();

  const { data: bookings } = await supabase
    .from("bookings")
    .select("*, leads(name, email, phone)")
    .order("created_at", { ascending: false });

  const rows = (bookings || []) as BookingRow[];

  return (
    <main className="min-h-screen bg-ink-bg text-cream antialiased">
      <header className="border-b border-hairline/30 bg-dark/80 backdrop-blur sticky top-0 z-40">
        <div className="container px-4 py-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="text-cream-muted hover:text-gold border-hairline"
            >
              <Link href="/adm-7xK9mP2vR8qW3zL1/dashboard">
                ← Назад к панели
              </Link>
            </Button>
            <div>
              <span className="block text-gold tracking-[0.14em] uppercase text-[10px] font-medium">
                Maragel
              </span>
              <span className="block text-ink font-serif font-semibold text-lg tracking-tight">
                Все бронирования
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <a href="/api/admin/exports/bookings" className="text-xs text-cream-muted hover:text-gold transition-colors no-underline flex items-center gap-2">
              <span className="w-3 h-3 border border-gold/30 rounded flex items-center justify-center">
                <span className="w-[6px] h-[6px] rounded-full bg-gold" />
              </span>
              Экспорт CSV
            </a>
            <form action={logout} style={{ display: "contents" }}>
              <Button variant="ghost" size="sm" className="text-cream-muted hover:text-crimson border-hairline">
                Выйти
              </Button>
            </form>
          </div>
        </div>
      </header>

      <div className="container px-4 py-12">
        <div className="flex items-center justify-between mb-8">
          <h1 className="font-serif font-semibold text-cream text-2xl mb-2 leading-none">
            Журнал бронирований
          </h1>
          <p className="text-cream-muted text-sm">
            {rows.length} записей
          </p>
        </div>

        <div className="rounded border border-hairline/30 bg-dark-2 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-[10px]">
              <thead>
                <tr className="border-b border-hairline/30 text-cream-muted bg-dark/50">
                  <th className="p-3 text-left">Клиент</th>
                  <th className="p-3 text-left">Услуга</th>
                  <th className="p-3 text-left">Дата</th>
                  <th className="p-3 text-left">Статус</th>
                  <th className="p-3 text-right">Цена</th>
                  <th className="p-3 text-left">Оплата</th>
                  <th className="p-3 text-left">Заметки</th>
                  <th className="p-3 text-left">Действия</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline/10">
                {rows.map((b) => {
                  const lead = (b as { leads?: { name?: string | null; email?: string | null; phone?: string | null } }).leads;
                  const st = statusConfig[b.status] || statusConfig.pending;
                  return (
                    <tr
                      key={b.id}
                      className="hover:bg-dark/20 transition-colors"
                    >
                      <td className="p-3">
                        <div className="text-cream">{lead?.name || "—"}</div>
                        <div className="text-cream-muted">
                          {lead?.email || "—"}
                        </div>
                        {lead?.phone && (
                          <div className="text-[9px] text-cream-muted">
                            {lead.phone}
                          </div>
                        )}
                      </td>
                      <td className="p-3 text-cream">
                        {serviceLabels[b.service_key] || b.service_key}
                      </td>
                      <td className="p-3 text-cream-muted">
                        {b.scheduled_at ? new Date(b.scheduled_at).toLocaleString("ru-RU") : "—"}
                      </td>
                      <td className="p-3">
                        <span className={st.color}>{st.label}</span>
                      </td>
                      <td className="p-3 text-right text-cream">
                        ${(b.price_cents / 100).toFixed(2)}
                      </td>
                      <td className="p-3">
                        <span
                          className={`text-[9px] px-2 py-0.5 rounded border ${
                            b.payment_status === "paid"
                              ? "border-crimson/30 bg-crimson/10 text-crimson"
                              : "border-hairline/30 bg-surface text-cream-muted"
                          }`}
                        >
                          {b.payment_status || "—"}
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="text-cream-muted text-[9px]">
                          {b.admin_notes || "—"}
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <form
                            action={async (formData: FormData) => {
                              await updateBookingStatus(formData);
                            }}
                            className="space-y-1"
                          >
                            <input type="hidden" name="booking_id" value={b.id} />
                            <select
                              name="status"
                              defaultValue={b.status}
                              className="w-full rounded border border-hairline bg-surface text-cream px-2 py-1.5 text-[9px] focus:outline-none focus:ring-1 focus:ring-crimson"
                            >
                              {Object.entries(statusConfig).map(([key, cfg]) => (
                                <option key={key} value={key}>
                                  {cfg.label}
                                </option>
                              ))}
                            </select>
                            <button
                              type="submit"
                              className="text-[9px] text-crimson underline underline-offset-2 hover:text-crimson/80 transition-colors"
                            >
                              Сохранить
                            </button>
                          </form>
                          <form
                            action={async (formData: FormData) => {
                              await addAdminNotes(formData);
                            }}
                            className="space-y-1"
                          >
                            <input type="hidden" name="booking_id" value={b.id} />
                            <textarea
                              name="notes"
                              defaultValue={b.admin_notes || ""}
                              className="w-full rounded border border-hairline bg-surface text-cream px-2 py-1.5 text-[9px] focus:outline-none focus:ring-1 focus:ring-crimson"
                              rows={2}
                            />
                            <button
                              type="submit"
                              className="text-[9px] text-crimson underline underline-offset-2 hover:text-crimson/80 transition-colors"
                            >
                              Заметки
                            </button>
                          </form>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-cream-muted">
                      Бронирований пока нет
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
}
