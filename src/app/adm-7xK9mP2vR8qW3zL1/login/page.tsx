import { login } from "@/actions/admin";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string; key?: string }>;
}) {
  const { error, message, key } = await searchParams;

  return (
    <main className="min-h-screen bg-ink-bg flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="mb-10 text-center">
          <div className="w-10 h-10 rounded bg-crimson flex items-center justify-center mx-auto mb-4">
            <span className="text-[10px] text-white">M</span>
          </div>
          <span className="block text-gold tracking-[0.14em] uppercase text-[10px] font-medium">
            Maragel
          </span>
          <p className="text-cream-muted text-xs mt-1 uppercase tracking-widest">
            Вход в админку
          </p>
        </div>

        {error === "invalid" && (
          <div className="mb-6 p-4 rounded border border-crimson bg-crimson-surface/20 text-sm text-crimson">
            Неверный email или пароль.
          </div>
        )}
        {error === "missing" && (
          <div className="mb-6 p-4 rounded border border-crimson bg-crimson-surface/20 text-sm text-crimson">
            Заполните оба поля.
          </div>
        )}
        {error === "rate_limited" && (
          <div className="mb-6 p-4 rounded border border-crimson bg-crimson-surface/20 text-sm text-crimson">
            Слишком много попыток входа. Попробуйте позже.
          </div>
        )}
        {error === "not_configured" && (
          <div className="mb-6 p-4 rounded border border-crimson bg-crimson-surface/20 text-sm text-crimson">
            {message
              ? decodeURIComponent(message)
              : "Админка ещё не настроена. Обратитесь к разработчику."}
          </div>
        )}

        <div className="rounded border border-hairline/30 bg-dark-2 p-8">
          <h2 className="font-serif font-semibold text-cream mb-6 leading-none">
            Войти в систему
          </h2>
          <form action={login} className="space-y-5">
            {key && (
              <input
                type="hidden"
                name="admin_access_key"
                value={key}
              />
            )}
            <div>
              <label className="block text-xs font-medium mb-1.5 text-cream uppercase tracking-wider">
                Email
              </label>
              <input
                name="email"
                type="email"
                required
                className="w-full rounded border border-hairline bg-surface text-cream px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-crimson"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5 text-cream uppercase tracking-wider">
                Пароль
              </label>
              <input
                name="password"
                type="password"
                required
                className="w-full rounded border border-hairline bg-surface text-cream px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-crimson"
                placeholder="••••••••"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded bg-crimson text-white font-serif font-semibold text-sm hover:bg-crimson/90 transition-colors min-h-[44px] tracking-wider uppercase"
            >
              Войти
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
