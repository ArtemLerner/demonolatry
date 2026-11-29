import Link from "next/link";

export const dynamic = "force-dynamic";

export default function BookingCancelled() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6">
      <div className="text-center max-w-md">
        <div className="mx-auto mb-8 w-20 h-20 rounded-full border border-crimson flex items-center justify-center">
          <span className="text-crimson font-serif font-bold text-3xl">✦</span>
        </div>
        <h1 className="text-5xl md:text-6xl font-serif font-semibold mb-6 leading-tight">
          Payment cancelled
        </h1>
        <p className="text-lg text-foreground-muted mb-10 max-w-md mx-auto leading-relaxed">
          Your session was not confirmed. You can try booking again whenever
          you're ready.
        </p>
        <Link href="/booking">
          <a className="inline-block px-8 py-3 rounded-md bg-crimson text-white text-sm font-medium hover:bg-crimson/90 transition-colors decoration-none">
            Book again
          </a>
        </Link>
      </div>
    </main>
  );
}
