import { Hero }               from "@/components/landing/Hero";
import { Features }           from "@/components/landing/Features";
import { MobileMoneySection } from "@/components/landing/MobileMoneySection";
import { Pricing }            from "@/components/landing/Pricing";
import { Footer }             from "@/components/landing/Footer";

export default function LandingPage() {
  return (
    <main className="min-h-screen">
      <Hero />
      <Features />
      <MobileMoneySection />
      <Pricing />
      <Footer />
    </main>
  );
}
