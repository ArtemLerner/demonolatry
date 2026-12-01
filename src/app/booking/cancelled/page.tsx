import type { Metadata } from "next";
import Link from "next/link";
import { Sigil } from "@/components/layout/signature";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Payment Cancelled — Maragel",
  description: "Your session was not confirmed. You can try booking again whenever you're ready.",
  robots: { index: false, follow: false },
};

export default function BookingCancelled() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 relative">
      <div className="absolute inset-0 -z-10 flex items-center justify-center pointer-events-none">
        <Sigil size="xl" animate strokeColor="var(--crimson)" className="opacity-10" />
      </div>
      <div className="relative z-10 text-center max-w-md">
        <div className="mx-auto mb-8 w-20 h-20 rounded-full border border-crimson flex items-center justify-center">
          <span className="text-crimson font-serif font-bold text-4xl">✦</span>
        </div>
        <h1 className="font-serif font-semibold text-ink mb-2 leading-none">
          Payment cancelled
        </h1>
        <p className="section-desc">
          Your session was not confirmed. You can try booking again whenever
          you’re ready.
        </p>

        <Link href="/booking">
          <a
            className="inline-block px-8 py-3 rounded border border-hairline text-ink hover:bg-surface-2 transition-colors decoration-none min-h-[44px]"
          >
            Book again
          </a>
        </Link>
      </div>
    </main>
  );
}
