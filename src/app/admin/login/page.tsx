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
        <div className="mb-10 text-center">
          <span className="font-serif font-semibold text-lg tracking-tight">
            [BRAND NAME]
          </span>
          <p className="text-xs text-foreground-dim mt-2">Admin login</p>
        </div>

        {error === "invalid" && (
          <div className="mb-6 p-4 rounded-xl border border-crimson bg-crimson-surface/30 text-sm text-crimson">
            Invalid email or password.
          </div>
        )}
        {error === "missing" && (
          <div className="mb-6 p-4 rounded-xl border border-crimson bg-crimson-surface/30 text-sm text-crimson">
            Please fill in both fields.
          </div>
        )}

        <div className="rounded-2xl border border-ink-border bg-surface p-8">
          <h2 className="text-3xl font-serif font-semibold mb-6 leading-tight">Sign in</h2>
          <form action={login} className="space-y-5">
            <div>
              <label className="block text-sm font-medium mb-1.5 text-foreground">
                Email
              </label>
              <input
                name="email"
                type="email"
                required
                className="w-full rounded-lg border border-ink-border bg-surface text-foreground px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-crimson"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5 text-foreground">
                Password
              </label>
              <input
                name="password"
                type="password"
                required
                className="w-full rounded-lg border border-ink-border bg-surface text-foreground px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-crimson"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-crimson text-white font-medium hover:bg-crimson/90 transition-colors"
            >
              Sign in
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
