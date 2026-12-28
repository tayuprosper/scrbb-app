import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import LessonPath from "@/components/LessonPath";
import LessonAnatomy from "@/components/LessonAnatomy";
import BuiltForHere from "@/components/BuiltForHere";
import Courses from "@/components/Courses";
import Plans from "@/components/Plans";
import Faq from "@/components/Faq";
import Download from "@/components/Download";
import Footer from "@/components/Footer";
import { SITE_URL } from "@/lib/courseSeo";
import { DOWNLOAD } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

// Tells Google who Scrbb is and that this is an Android app.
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
      "@type": "MobileApplication",
      name: "Scrbb",
      url: `${SITE_URL}/`,
      description: "Short, practical courses for life and work in Cameroon, with a quiz after every lesson.",
      applicationCategory: "EducationalApplication",
      operatingSystem: "Android",
      softwareVersion: DOWNLOAD.version,
      downloadUrl: DOWNLOAD.apkUrl,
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
        <LessonPath />
        <LessonAnatomy />
        <BuiltForHere />
        <Courses />
        <Plans />
        <Faq />
        <Download />
      </main>
      <Footer />
    </div>
  );
}
