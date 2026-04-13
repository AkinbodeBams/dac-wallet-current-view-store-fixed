import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Features from "@/components/Features";
import Earnings from "@/components/Earnings";
import Security from "@/components/Security";
import CoinMarquee from "@/components/CoinMarquee";
import Privacy from "@/components/Privacy";
import Stats from "@/components/Stats";
import CTA from "@/components/CTA";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import Partners from "@/components/Partners";

export default function Home() {
  return (
    <div className="bg-background text-foreground selection:bg-primary/20 selection:text-foreground">
      <div className="pointer-events-none fixed inset-x-0 top-0 z-0 h-96 bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.16),transparent_55%)] dark:bg-[radial-gradient(circle_at_top,rgba(96,165,250,0.18),transparent_55%)]" />
      <Header />
      <main className="relative z-10">
        <Hero />
        <Features />
        <Earnings />
        <Security />
        <CoinMarquee />
        <Privacy />
        <Stats />
        <Partners />
        <CTA />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
