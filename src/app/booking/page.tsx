import { BookingForm } from "@/components/booking/booking-form";
import { listProviders } from "@/lib/payment";

export const dynamic = "force-dynamic";

export default async function BookingPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const { service } = await searchParams;
  const availableProviders = listProviders().map((p) => p.name);

  return (
    <main className="min-h-screen flex flex-col">
      <section className="relative section">
        <div className="container">
          <div className="section-eyebrow mb-2">Book a session</div>
          <h2 className="text-5xl md:text-6xl font-serif font-semibold mb-2 leading-tight">
            Reserve your working
          </h2>
          <hr className="gold-divider mb-10" />
          <BookingForm defaultService={service} availableProviders={availableProviders} />
        </div>
      </section>
    </main>
  );
}
