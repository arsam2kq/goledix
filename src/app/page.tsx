import { MarketProvider } from "@/components/MarketProvider";
import { BackToTop } from "@/components/BackToTop";
import { Nav } from "@/components/Nav";
import { Preloader } from "@/components/Preloader";
import { ScrollProgress } from "@/components/ScrollProgress";
import { ActiveSectionTracker } from "@/components/ActiveSectionTracker";
import { SectionRail } from "@/components/ui/SectionRail";
import { SmoothScroll } from "@/components/SmoothScroll";
import { LazyScene } from "@/components/three/LazyScene";
import { Analytics } from "@/components/sections/Analytics";
import { CtaBand } from "@/components/sections/CtaBand";
import { GoldCalculator } from "@/components/sections/Calculator";
import { Dashboard } from "@/components/sections/Dashboard";
import { Footer } from "@/components/sections/Footer";
import { Hero } from "@/components/sections/Hero";
import { Manifesto } from "@/components/sections/Manifesto";
import { News } from "@/components/sections/News";
import { Showcase } from "@/components/sections/Showcase";

export default function HomePage() {
  return (
    <>
      <Preloader />
      <MarketProvider />
      <SmoothScroll />

      <LazyScene />
      <div className="grid-lines" aria-hidden />
      <div className="aurora" aria-hidden />
      <div className="vignette" aria-hidden />
      <div className="grain" aria-hidden />

      <ScrollProgress />
      <Nav />
      <ActiveSectionTracker />
      <SectionRail />
      <BackToTop />

      <main id="content" className="relative z-10">
        <Hero />
        <Showcase />
        <Dashboard />
        <Analytics />
        <GoldCalculator />
        <Manifesto />
        <News />
        <CtaBand />
      </main>

      <Footer />
    </>
  );
}
