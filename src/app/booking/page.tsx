import { BookingForm } from "@/components/booking/booking-form";
import { listProviders } from "@/lib/payment";
import Image from "next/image";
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
      <div className="absolute inset-0 -z-10 flex items-center justify-center pointer-events-none">
        <Sigil size="xl" animate strokeColor="var(--gold)" className="opacity-10" />
      </div>

      <div className="container relative z-10 px-4 py-12 md:py-20">
        <div className="text-center">
          <SectionLabel roman="Begin" />
          <h1 className="font-serif font-semibold text-ink mb-2 leading-none">
            Reserve your working
          </h1>
          <DiamondDivider className="w-8 h-8 mx-auto mb-4" />
          <p className="section-desc mx-auto max-w-2xl">
            Pick a service, choose your date and time, and complete payment
            through your chosen method.
          </p>
        </div>
      </div>

      <div className="relative z-10">
        <HairlineFrame className="max-w-3xl mx-auto p-8 md:p-12">
          <div className="grid gap-8 md:grid-cols-2 items-start justify-center">
            <div className="flex flex-col gap-4">
              <div className="relative h-[450px] md:h-[550px] w-full max-w-xs mx-auto">
                <Image
                  src="/.jpg"
                  alt="Ritual space with candles"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="rounded border border-hairline/50 object-cover opacity-75 shadow-glow"
                  style={{ objectPosition: "center" }}
                />
                <div className="absolute -inset-1 bg-gradient-to-br from-crimson/20 via-transparent to-gold/20 rounded" />
              </div>
            </div>
            <div className="flex flex-col gap-6 max-w-lg mx-auto">
              <BookingForm
                defaultService={service}
                availableProviders={availableProviders}
              />
            </div>
          </div>
        </HairlineFrame>
      </div>
    </main>
  );
}
