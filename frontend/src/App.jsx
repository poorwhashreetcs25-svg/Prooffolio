import Header from "./components/Header";
import Hero from "./components/Hero";
import Stats from "./components/Stats";
import ProblemSection from "./components/ProblemSection";
import HowItWorks from "./components/HowItWorks";
import VerifyTool from "./components/VerifyTool";
import Footer from "./components/Footer";

function scrollToTool() {
  document.getElementById("verify").scrollIntoView({ behavior: "smooth" });
}

export default function App() {
  return (
    <>
      <Header onGetVerified={scrollToTool} />
      <Hero onGetVerified={scrollToTool} />
      <Stats />
      <ProblemSection />
      <HowItWorks />
      <VerifyTool />
      <Footer />
    </>
  );
}
