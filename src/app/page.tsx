import { metadata } from "./layout";
import { signupNewsletter } from "@/actions/newsletter";
import Hero from "@/components/sections/hero";
import About from "@/components/sections/about";
import Services from "@/components/sections/services";
import HowItWorks from "@/components/sections/how-it-works";
import Testimonials from "@/components/sections/testimonials";
import FAQ from "@/components/sections/faq";
import Newsletter from "@/components/sections/newsletter";
import Footer from "@/components/sections/footer";

export default function LandingPage() {
  return (
    <main id="content" className="min-h-screen relative">
      <Hero />
      <About />
      <Services />
      <HowItWorks />
      <Testimonials />
      <FAQ />
      <Newsletter onSubmit={signupNewsletter} />
      <Footer />
    </main>
  );
}
