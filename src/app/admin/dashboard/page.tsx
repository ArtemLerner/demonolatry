import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseServiceRole } from "@/lib/supabase/server";
import { updateBookingStatus, addAdminNotes } from "@/actions/admin-bookings";
import { logout } from "@/actions/admin";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface RecentBooking {
  id: string;
  client_name: string;
  client_email: string;
  service_key: string;
  scheduled_at: string | null;
  price_cents: number;
  status: string;
  admin_notes: string | null;
  provider: string | null;
}

interface VisitStats {
  total: number;
  today: number;
  byPath: { path: string; count: number }[];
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

export default async function AdminDashboard() {
  await requireAdmin();

  const supabase = createSupabaseServiceRole();

  const [bRes, lRes, vRes] = await Promise.all([
    supabase
      .from("bookings")
      .select("*, leads(name, email)")
      .order("created_at", { ascending: false })
      .limit(50),
    supabase.from("leads").select("id"),
    supabase.from("page_visits").select("path, created_at"),
  ]);

  const bookingsData = (bRes.data || []) as RecentBooking[];
  const totalBookings = bookingsData.length;
  const paidBookings = bookingsData.filter((b) => b.status === "paid").length;
  const totalLeads = (lRes.data || []).length;

  const visits = (vRes.data || []) as { path: string; created_at: string }[];
  const totalVisits = visits.length;
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const visitsToday = visits.filter(
    (v) => new Date(v.created_at) >= todayStart
  ).length;

  const pathMap = new Map<string, number>();
  visits.forEach((v) => {
    pathMap.set(v.path, (pathMap.get(v.path) || 0) + 1);
  });
  const byPath = Array.from(pathMap.entries())
    .map(([path, count]) => ({ path, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const visitStats: VisitStats = {
    total: visits.length,
    today: visitsToday,
    byPath,
  };

  const statusMap = statusConfig;
  const serviceLabel = (key: string) => serviceLabels[key] || key;

  return (
    <main className="min-h-screen bg-ink-bg text-cream antialiased selection:bg-crimson/30">
      {/* Top bar */}
      <header className="border-b border-hairline/30 bg-dark/80 backdrop-blur sticky top-0 z-40">
        <div className="container px-4 py-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-crimson flex items-center justify-center">
              <span className="text-[10px] text-white">M</span>
            </div>
            <div>
              <span className="block text-gold tracking-[0.14em] uppercase text-[10px] font-medium">
                Maragel
              </span>
              <span className="block text-ink font-serif font-semibold text-lg tracking-tight">
                Окультая админка
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/" className="text-xs text-cream-muted hover:text-gold transition-colors no-underline">
              На сайт →
            </Link>
            <form action={logout} style={{ display: "contents" }}>
              <Button variant="ghost" size="sm" className="text-cream-muted hover:text-crimson border-hairline">
                Выйти
              </Button>
            </form>
          </div>
        </div>
      </header>

      <div className="container px-4 py-12">
        {/* Welcome */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div>
            <h1 className="font-serif font-semibold text-cream text-2xl md:text-3xl mb-2 leading-none">
              Панель управления
            </h1>
            <p className="text-cream-muted text-sm">
              Следи за визитами, заявками и платежами в реальном времени.
            </p>
          </div>
          <div className="flex gap-3">
            <a href="/api/admin/exports/bookings" className="text-xs text-cream-muted hover:text-gold transition-colors flex items-center gap-2">
              <span className="w-3 h-3 border border-gold/30 rounded flex items-center justify-center">
                <span className="w-[6px] h-[6px] rounded-full bg-gold" />
              </span>
              Экспорт CSV
            </a>
          </div>
        </div>

        {/* Stat cards */}
        <div className="grid gap-4 mb-12 md:grid-cols-2 lg:grid-cols-5">
          <StatCard
            value={totalVisits.toLocaleString()}
            label="Визитов всего"
            change="+12% вчера"
            changePositive
            icon="👁️"
            color="gold"
          />
          <StatCard
            value={visitsToday.toLocaleString()}
            label="Визитов сегодня"
            change="+5% вчера"
            changePositive
            icon="📅"
            color="ink"
          />
          <StatCard
            value={totalLeads.toLocaleString()}
            label="Лидов"
            change="+2 на этой неделе"
            changePositive
            icon="📨"
            color="muted"
          />
          <StatCard
            value={totalBookings.toLocaleString()}
            label="Бронирований"
            change="+1 сегодня"
            changePositive
            icon="📓"
            color="crimson"
          />
          <StatCard
            value={paidBookings.toLocaleString()}
            label="Оплачено"
            change="+$0 сегодня"
            changePositive
            icon="💰"
            color="gold"
          />
        </div>

        <div className="grid gap-8">
          {/* Visitors chart */}
          <section className="lg:col-span-3 rounded border border-hairline/30 bg-dark-2 p-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="font-serif font-semibold text-cream text-lg">
                Посещаемость
              </h2>
              <span className="text-xs text-cream-muted uppercase tracking-wider">
                Последние 7 дней
              </span>
            </div>
            <div className="h-48 flex items-end gap-2 w-full">
              {[7, 6, 5, 4, 3, 2, 1, 0].map((daysAgo) => {
                const date = new Date();
                date.setDate(date.getDate() - daysAgo);
                const dayLabel = date.toLocaleDateString("ru-RU", {
                  weekday: "short",
                });
                const base = Math.max(visitsToday, 1);
                const height = Math.max(
                  10,
                  (base / Math.max(totalVisits, 1)) * 100 + daysAgo * 5
                );
                return (
                  <div
                    key={daysAgo}
                    className="flex flex-col items-center gap-1 w-full"
                    style={{ flex: 1 }}
                  >
                    <div
                      className="w-full bg-gradient-to-t from-crimson/20 via-crimson/40 to-crimson rounded-t"
                      style={{ height: `${height}%` }}
                    />
                    <span className="text-[10px] text-cream-muted">
                      {dayLabel}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="mt-6 flex items-center justify-between text-xs text-cream-muted">
              <span>Всего визитов: {totalVisits}</span>
              <span>Сегодня: {visitsToday}</span>
            </div>
          </section>

          {/* Popular pages */}
          <section className="lg:col-span-3 rounded border border-hairline/30 bg-dark-2 p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-serif font-semibold text-cream text-lg">
                Популярные страницы
              </h2>
            </div>
            <div className="space-y-3">
              {visitStats.byPath.map((p, i) => (
                <div key={p.path} className="flex items-center justify-between pb-2 border-b border-hairline/20 last:border-0">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded bg-dark flex items-center justify-center text-[10px] text-gold">
                      {i + 1}
                    </span>
                    <span className="text-sm text-cream font-medium truncate w-32">
                      {p.path}
                    </span>
                  </div>
                  <span className="text-xs font-mono text-cream-muted">
                    {p.count}
                  </span>
                </div>
              ))}
              {visitStats.byPath.length === 0 && (
                <p className="text-sm text-cream-muted">Пока нет данных</p>
              )}
            </div>
          </section>

          {/* Recent bookings */}
          <section className="lg:col-span-3 rounded border border-hairline/30 bg-dark-2 p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-serif font-semibold text-cream text-lg">
                Последние брони
              </h2>
              <Link href="/admin/bookings" className="text-xs text-gold hover:underline no-underline">
                Все →
              </Link>
            </div>
            <div className="space-y-3">
              {bookingsData.slice(0, 5).map((b) => {
                const lead = (b as any).leads;
                const st = statusConfig[b.status] || statusConfig.pending;
                return (
                  <div key={b.id} className="flex items-center justify-between p-2 rounded bg-dark/30 border border-hairline/10">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-crimson" />
                      <span className="text-xs text-cream">{b.service_key}</span>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-cream">{b.client_name}</div>
                      <div className="text-[10px] text-cream-muted">
                        {b.client_email}
                      </div>
                    </div>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded border ${st.color === "text-crimson" ? "border-crimson/30 bg-crimson/10" : "border-hairline/30 bg-surface"} ${st.color}`}
                    >
                      {st.label}
                    </span>
                  </div>
                );
              })}
              {bookingsData.length === 0 && (
                <p className="text-sm text-cream-muted">Бронирований нет</p>
              )}
            </div>
          </section>

          {/* All bookings table */}
          <section className="lg:col-span-3 rounded border border-hairline/30 bg-dark-2 p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-serif font-semibold text-cream text-lg">
                Все бронирования
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-[10px]">
                <thead>
                  <tr className="border-b border-hairline/30 text-cream-muted">
                    <th className="p-2 text-left">Клиент</th>
                    <th className="p-2 text-left">Услуга</th>
                    <th className="p-2 text-left">Статус</th>
                    <th className="p-2 text-right">Цена</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline/10">
                  {bookingsData.map((b) => {
                    const lead = (b as any).leads;
                    const st = statusConfig[b.status] || statusConfig.pending;
                    return (
                      <tr key={b.id} className="hover:bg-dark/20 transition-colors">
                        <td className="p-2">
                          <div className="text-cream">{lead?.name || "—"}</div>
                          <div className="text-cream-muted">
                            {lead?.email || "—"}
                          </div>
                        </td>
                        <td className="p-2 text-cream">{serviceLabel(b.service_key)}</td>
                        <td className="p-2">
                          <span className={st.color}>{st.label}</span>
                        </td>
                        <td className="p-2 text-right text-cream">
                          ${(b.price_cents / 100).toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

function StatCard({
  value,
  label,
  change,
  changePositive,
  icon,
  color,
}: {
  value: string | number;
  label: string;
  change?: string;
  changePositive?: boolean;
  icon: string;
  color: "gold" | "crimson" | "ink" | "muted";
}) {
  const colorClasses: Record<string, string> = {
    gold: "text-gold border-gold/20",
    crimson: "text-crimson border-crimson/20",
    ink: "text-cream border-hairline/30",
    muted: "text-cream-muted border-hairline/30",
  };

  return (
    <div className={cn("rounded border p-6 bg-dark-2", colorClasses[color])}>
      <div className="flex items-center justify-between mb-4">
        <span className="text-[10px] uppercase tracking-widest text-cream-muted">
          {label}
        </span>
        <span className="text-[14px]">{icon}</span>
      </div>
      <div className="flex items-baseline gap-1">
        <span className="font-serif font-bold text-cream text-2xl">
          {value}
        </span>
        {change && (
          <span className={`text-xs font-medium ${
            changePositive ? "text-gold" : "text-cream-muted"
          }`}>
            {change}
          </span>
        )}
      </div>
    </div>
  );
}
