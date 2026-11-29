import Link from "next/link";

export const dynamic = "force-dynamic";

export default function BookingCancelled() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6">
      <div className="text-center max-w-md">
        <div className="mx-auto mb-6 w-16 h-16 rounded-full border border-crimson flex items-center justify-center">
          <span className="text-crimson font-serif font-bold text-2xl">✦</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-serif font-semibold mb-4">
          Payment cancelled
        </h1>
        <p className="text-ink-muted mb-8">
          Your session was not confirmed. You can try booking again whenever
          you're ready.
        </p>
        <Link href="/booking">
          <a className="inline-block px-6 py-2.5 rounded-md bg-crimson text-white text-sm font-medium hover:bg-crimson/90 transition-colors decoration-none">
            Book again
          </a>
        </Link>
      </div>
    </main>
  );
}
