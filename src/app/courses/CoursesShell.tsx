// Pieces shared by /courses and /courses/<slug>
import Link from "next/link";
import type { ReactNode } from "react";
import FinalCta from "@/components/FinalCta";
import Footer from "@/components/Footer";
import ModuleCover from "@/components/ModuleCover";
import Nav from "@/components/Nav";
import type { Course } from "@/lib/courseSeo";
import s from "./courses.module.css";

// Same menu, font, closing CTA and footer as the homepage
export function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="sb-page">
      <Nav />
      <main>
        <div className={s.page}>{children}</div>
        <FinalCta />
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
        <div className={s.coverWrap}>
          <ModuleCover color={c.color} icon={c.icon} height={168} />
          <span className={s.floatBadge}>
            <PlanTag plan={c.plan} />
          </span>
          {c.comingSoon && <span className={s.soonBadge}>Coming soon</span>}
        </div>
        <div className={s.cardBody}>
          <Heading className={s.cardTitle}>{c.title}</Heading>
          <p className={s.cardBlurb}>{c.blurb}</p>
          <div className={s.courseChips}>
            <span className={s.chip}>{c.level}</span>
            {count ? <span className={s.chip}>{count} lessons</span> : null}
            {c.plan === "pro" && !c.comingSoon ? <span className={s.chip}>First 3 free</span> : null}
          </div>
        </div>
      </Link>
    </li>
  );
}
