// Pieces shared by /courses and /courses/<slug>
import Link from "next/link";
import type { ReactNode } from "react";
import Download from "@/components/Download";
import Footer from "@/components/Footer";
import ModuleCover from "@/components/ModuleCover";
import Nav from "@/components/Nav";
import type { Course } from "@/lib/courseSeo";
import s from "./courses.module.css";

// Same menu, font, download section and footer as the homepage
export function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="sb-page">
      <Nav />
      <main>
        <div className={s.page}>{children}</div>
        <Download />
      </main>
      <Footer />
    </div>
  );
}

export function PlanTag({ plan }: { plan: Course["plan"] }) {
  return plan === "pro" ? (
    <span className={`${s.tag} ${s.pro}`}>Pro</span>
  ) : (
    <span className={`${s.tag} ${s.free}`}>Free</span>
  );
}

export function CourseCard({ c, headingLevel = 3 }: { c: Course; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const count = c.lessons?.length;
  return (
    <li>
      <Link href={`/courses/${c.slug}`} prefetch={false} className={`${s.card} ${s.courseCard}`}>
        <ModuleCover color={c.color} icon={c.icon} />
        <div className={s.cardBody}>
          <div className={s.chips}>
            <PlanTag plan={c.plan} />
            {c.comingSoon ? <span className={s.chip}>Coming soon</span> : null}
            {count ? <span className={s.chip}>{count} lessons</span> : null}
          </div>
          <Heading className={s.cardTitle}>{c.title}</Heading>
          <p className={s.cardBlurb}>{c.blurb}</p>
          <span className={s.cardMore}>See the course →</span>
        </div>
      </Link>
    </li>
  );
}
