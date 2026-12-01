import { login } from "@/actions/admin";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string }>;
}) {
  const { error, message } = await searchParams;

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="mb-10 text-center">
          <span className="font-serif font-semibold text-lg tracking-tight">
            Maragel
          </span>
          <p className="text-[11px] text-muted mt-2 uppercase tracking-widest">Admin login</p>
        </div>

        {error === "invalid" && (
          <div className="mb-6 p-4 rounded border border-crimson bg-crimson-surface text-sm text-crimson">
            Invalid email or password.
          </div>
        )}
        {error === "missing" && (
          <div className="mb-6 p-4 rounded border border-crimson bg-crimson-surface text-sm text-crimson">
            Please fill in both fields.
          </div>
        )}
        {error === "not_configured" && (
          <div className="mb-6 p-4 rounded border border-crimson bg-crimson-surface text-sm text-crimson">
            {message ? decodeURIComponent(message) : "Админка ещё не настроена."}
          </div>
        )}

        <div className="rounded border-hairline bg-surface p-8">
          <h2 className="font-serif font-semibold text-ink mb-6 leading-none">
            Sign in
          </h2>
          <form action={login} className="space-y-5">
            <div>
              <label className="block text-sm font-medium mb-1.5 text-ink">
                Email
              </label>
              <input
                name="email"
                type="email"
                required
                className="w-full rounded border border-hairline bg-surface text-ink px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-crimson"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5 text-ink">
                Password
              </label>
              <input
                name="password"
                type="password"
                required
                className="w-full rounded border border-hairline bg-surface text-ink px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-crimson"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded bg-crimson text-white font-medium hover:bg-crimson/90 transition-colors min-h-[44px]"
            >
              Sign in
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
