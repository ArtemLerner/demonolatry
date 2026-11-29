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
      <BookingForm
        defaultService={service}
        availableProviders={availableProviders}
      />
    </main>
  );
}
