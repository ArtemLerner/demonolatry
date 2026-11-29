import { BookingForm } from "@/components/booking/booking-form";
import { listProviders } from "@/lib/payment";
import { SectionLabel } from "@/components/layout/signature";
import { DiamondDivider } from "@/components/layout/signature";
import { HairlineFrame } from "@/components/layout/signature";
import { Sigil } from "@/components/layout/signature";

export const dynamic = "force-dynamic";

export default async function BookingPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const { service } = await searchParams;
  const availableProviders = listProviders().map((p) => p.name);

  return (
    <main className="min-h-screen flex flex-col relative">
      <div className="container relative z-10 px-4 py-12 md:py-20">
        <SectionLabel roman="Begin" />
        <h1 className="font-serif font-semibold text-ink mb-2 leading-none">
          Reserve your working
        </h1>
        <DiamondDivider className="w-8 h-8 mb-4" />
        <p className="section-desc">
          Pick a service, choose your date and time, and complete payment
          through your chosen method.
        </p>
      </div>
      <HairlineFrame className="max-w-2xl mx-auto p-8 md:p-12">
        <BookingForm
          defaultService={service}
          availableProviders={availableProviders}
        />
      </HairlineFrame>
      <div className="absolute inset-0 -z-10 flex items-center justify-center pointer-events-none">
        <Sigil size="xl" animate strokeColor="var(--gold)" className="opacity-10" />
      </div>
    </main>
  );
}
