import Link from "next/link";
import { Sigil } from "@/components/layout/signature";
import { DiamondDivider } from "@/components/layout/signature";

export const metadata = {
  title: "Not Found — Maragel",
  description: "The page you're looking for doesn't exist.",
};

export default function NotFound() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 relative">
      <div className="absolute inset-0 -z-10 flex items-center justify-center pointer-events-none">
        <Sigil size="xl" animate strokeColor="var(--gold)" className="opacity-10" />
      </div>
      <div className="relative z-10 text-center">
        <div className="mx-auto mb-8 w-20 h-20 rounded-full border border-gold flex items-center justify-center">
          <span className="text-gold font-serif font-bold text-4xl">✦</span>
        </div>
        <h1 className="font-serif font-semibold text-ink mb-4 leading-none">
          This path leads nowhere.
        </h1>
        <DiamondDivider className="w-8 h-8 mb-6" />
        <p className="section-desc">
          The path you seek does not exist here. Perhaps it was never meant to
          be found.
        </p>
        <Link
          href="/"
          className="inline-block px-8 py-3 rounded border border-hairline text-ink hover:bg-surface-2 transition-colors decoration-none min-h-[44px]"
        >
          Return to the working
        </Link>
      </div>
    </main>
  );
}
