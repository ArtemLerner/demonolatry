import type { Metadata } from "next";
import { BookingForm } from "@/components/booking/booking-form";
import { SectionLabel } from "@/components/layout/signature";
import { DiamondDivider } from "@/components/layout/signature";
import Footer from "@/components/sections/footer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Запись на сеанс — Maragel",
  description:
    "Запишитесь на консультацию или ритуальную сессию у Maragel. Бесплатная консультация, диагностика от $30, ритуалы от $150. Ответ в течение 24 часов.",
  openGraph: {
    title: "Запись на сеанс — Maragel",
    description:
      "Запишитесь на консультацию или ритуальную сессию у Maragel. Бесплатная консультация, диагностика от $30, ритуалы от $150.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Запись на сеанс — Maragel",
    description:
      "Запишитесь на консультацию или ритуальную сессию у Maragel.",
  },
};

export default async function BookingPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const { service } = await searchParams;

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
            Pick a service and submit your request. Maragel will contact you
            within 24 hours via WhatsApp or email to discuss payment and service
            details.
          </p>
        </div>

        {/* Centered booking form */}
        <div className="mt-16 md:mt-20 mx-auto max-w-2xl">
          <BookingForm defaultService={service} />
        </div>
      </div>

      <Footer />
    </main>
  );
}
