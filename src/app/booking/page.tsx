import { BookingForm } from "@/components/booking/booking-form";
import { listProviders } from "@/lib/payment";
import { SectionLabel } from "@/components/layout/signature";
import { DiamondDivider } from "@/components/layout/signature";
import Footer from "@/components/sections/footer";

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
      <div className="container relative z-10 px-4 py-12 md:py-24">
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

        {/* Centered booking form */}
        <div className="mt-16 md:mt-20 mx-auto max-w-2xl">
          <BookingForm
            defaultService={service}
            availableProviders={availableProviders}
          />
        </div>
      </div>

      <Footer />
    </main>
  );
}
