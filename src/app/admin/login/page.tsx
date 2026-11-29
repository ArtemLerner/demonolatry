import { login } from "@/actions/admin";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="mb-8 text-center">
          <span className="font-serif font-semibold text-lg tracking-tight">
            [BRAND NAME]
          </span>
          <p className="text-xs text-ink-muted mt-1">Admin login</p>
        </div>

        {error === "invalid" && (
          <div className="mb-4 p-3 rounded-md border border-crimson bg-crimson/10 text-sm text-crimson">
            Invalid email or password.
          </div>
        )}
        {error === "missing" && (
          <div className="mb-4 p-3 rounded-md border border-crimson bg-crimson/10 text-sm text-crimson">
            Please fill in both fields.
          </div>
        )}

        <div className="rounded-xl border border-ink-border bg-ink-card p-6">
          <h2 className="text-2xl font-serif font-semibold mb-6">Sign in</h2>
          <form action={login} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-foreground">
                Email
              </label>
              <input
                name="email"
                type="email"
                required
                className="w-full rounded-md border border-ink-border bg-ink-bg text-foreground px-3 py-2 focus:outline-none focus:ring-1 focus:ring-crimson"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-foreground">
                Password
              </label>
              <input
                name="password"
                type="password"
                required
                className="w-full rounded-md border border-ink-border bg-ink-bg text-foreground px-3 py-2 focus:outline-none focus:ring-1 focus:ring-crimson"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-md bg-crimson text-white font-medium hover:bg-crimson/90 transition-colors"
            >
              Sign in
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
