import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function BookingSuccess({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id } = await searchParams;

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6">
      <div className="text-center max-w-md">
        <div className="mx-auto mb-6 w-16 h-16 rounded-full border border-gold flex items-center justify-center">
          <span className="text-gold font-serif font-bold text-2xl">✦</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-serif font-semibold mb-4">
          Booking received
        </h1>
        <p className="text-ink-muted mb-8">
          Thank you. Your session is reserved pending payment. Complete
          checkout through Stripe to confirm.
        </p>
        {session_id && (
          <p className="text-[12px] text-ink-muted mb-6">
            Session: {session_id}
          </p>
        )}
        <Link href="/">
          <a className="inline-block px-6 py-2.5 rounded-md bg-crimson text-white text-sm font-medium hover:bg-crimson/90 transition-colors decoration-none">
            Return home
          </a>
        </Link>
      </div>
    </main>
  );
}
