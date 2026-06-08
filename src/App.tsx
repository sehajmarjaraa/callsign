import { Nav } from "./components/Nav";
import { Hero } from "./components/Hero";
import { Demo } from "./components/Demo";
import { HowItWorks } from "./components/HowItWorks";
import { LiveMode } from "./components/LiveMode";
import { Footer } from "./components/Footer";

export default function App() {
  return (
    <div id="top" className="min-h-screen bg-ink-950">
      <Nav />
      <main>
        <Hero />
        <Demo />
        <HowItWorks />
        <LiveMode />
      </main>
      <Footer />
    </div>
  );
}
