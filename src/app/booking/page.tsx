import { BookingForm } from "@/components/booking/booking-form";

export const dynamic = "force-dynamic";

export default async function BookingPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const { service } = await searchParams;

  return (
    <main className="min-h-screen flex flex-col">
      <BookingForm defaultService={service} />
    </main>
  );
}
