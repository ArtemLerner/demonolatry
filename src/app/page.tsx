import type { Metadata } from "next";
import Hero from "@/components/sections/hero";
import About from "@/components/sections/about";
import Services from "@/components/sections/services";
import HowItWorks from "@/components/sections/how-it-works";
import Testimonials from "@/components/sections/testimonials";
import FAQ from "@/components/sections/faq";
import Begin from "@/components/sections/begin";
import Footer from "@/components/sections/footer";
import { SITE } from "@/content/site";

export const metadata: Metadata = {
  title: "Maragel — Консультации и ритуальная помощь",
  description: SITE.description,
  openGraph: {
    title: "Maragel — Консультации и ритуальная помощь",
    description: SITE.description,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Maragel — Консультации и ритуальная помощь",
    description: SITE.description,
  },
};

export default function LandingPage() {
  return (
    <main id="content" className="min-h-screen relative pt-20">
      <Hero />
      <About />
      <Services />
      <HowItWorks />
      <Testimonials />
      <FAQ />
      <Begin />
      <Footer />
    </main>
  );
}
