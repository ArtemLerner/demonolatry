import type { Metadata } from "next";
import SuccessPage from "./success-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Booking Confirmed — Maragel",
  description: "Your booking has been received. Maragel will contact you within 24 hours.",
  robots: { index: false, follow: false },
};

export default async function BookingSuccess({
  searchParams,
}: {
  searchParams: Promise<{ booking_id?: string }>;
}) {
  const params = await searchParams;
  return <SuccessPage searchParams={params} />;
}
