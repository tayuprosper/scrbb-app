import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Stats from "@/components/Stats";
import BrowseSubjects from "@/components/BrowseSubjects";
import LessonPath from "@/components/LessonPath";
import LessonAnatomy from "@/components/LessonAnatomy";
import BuiltForHere from "@/components/BuiltForHere";
import Courses from "@/components/Courses";
import Plans from "@/components/Plans";
import Faq from "@/components/Faq";
import FinalCta from "@/components/FinalCta";
import Footer from "@/components/Footer";
import { SITE_URL } from "@/lib/courseSeo";

export const metadata: Metadata = { alternates: { canonical: "/" } };

// Tells Google who Scrbb is and that this is a web app, not a native install.
// Don't add ratings here until there are real ones: Google penalises made-up reviews.
const ABOUT = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Scrbb",
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/icon-512.png`,
      areaServed: { "@type": "Country", name: "Cameroon" },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "Scrbb",
      url: `${SITE_URL}/`,
      inLanguage: "en",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "WebApplication",
      name: "Scrbb",
      url: `${SITE_URL}/learn`,
      description: "Short, practical courses for life and work in Cameroon, with a quiz after every lesson.",
      applicationCategory: "EducationalApplication",
      browserRequirements: "Requires a modern web browser",
      offers: { "@type": "Offer", price: "0", priceCurrency: "XAF" },
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

// scrbb-app.site/
export default function HomePage() {
  return (
    <div className="sb-page">
      <JsonLd data={ABOUT} />
      <Nav />
      <main>
        <Hero />
        <Stats />
        <BrowseSubjects />
        <LessonPath />
        <LessonAnatomy />
        <BuiltForHere />
        <Courses />
        <Plans />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}
