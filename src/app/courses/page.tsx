import type { Metadata } from "next";
import JsonLd from "../../components/JsonLd";
import { COURSES, LIVE_COURSES, SITE_URL } from "../../lib/courseSeo";
import { Shell } from "./CoursesShell";
import CoursesExplorer from "./CoursesExplorer";
import CoursesHeroVisual from "./CoursesHeroVisual";
import s from "./courses.module.css";

export const metadata: Metadata = {
  title: { absolute: "Online Courses in Cameroon: Free Lessons on Your Phone | Scrbb" },
  description:
    "Learn cyber security, AI for business, accounting, website building and online safety on your phone. Free courses and Pro courses, made for Cameroon.",
  alternates: { canonical: `${SITE_URL}/courses` },
  openGraph: {
    title: "Online Courses in Cameroon: Free Lessons on Your Phone",
    description: "AI, accounting, cyber security, websites and online safety. Short lessons made for Cameroon.",
    url: `${SITE_URL}/courses`,
    siteName: "Scrbb",
    type: "website",
  },
};

// scrbb-app.site/courses
export default function CoursesPage() {
  const list = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: LIVE_COURSES.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${SITE_URL}/courses/${c.slug}`,
      name: c.title,
    })),
  };

  return (
    <Shell>
      <JsonLd data={list} />
      <section className={s.hero}>
        <div className={s.wrap}>
          <div className={s.heroTop}>
            <div>
              <p className={s.eyebrow}>Courses</p>
              <h1 className={s.h1}>Learn practical skills in Cameroon, on your phone.</h1>
              <p className={s.lead}>
                Short lessons with a quiz after each one, written for life and work in Cameroon. Free courses are
                free in full, and every Pro course lets you try the first 3 lessons for free.
              </p>
            </div>
            <CoursesHeroVisual courses={COURSES} />
          </div>
          <CoursesExplorer courses={COURSES} />
        </div>
      </section>
    </Shell>
  );
}
