import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Recommended from "@/components/Recommended";
import HowItWorks from "@/components/HowItWorks";
import PopularServices from "@/components/PopularServices";
import DownloadApp from "@/components/DownloadApp";
import Footer from "@/components/Footer";

const Index = () => (
  <main className="overflow-x-hidden">
    <Navbar />
    <Hero />
    <Recommended />
    <PopularServices />
    <HowItWorks />
    <DownloadApp />
    <Footer />
  </main>
);

export default Index;
