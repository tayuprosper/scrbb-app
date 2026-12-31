import Link from "next/link";
import { CoverIcon } from "@/lib/icon-map";

type Subject = { title: string; tagline: string; color: string; icon: string; href: string };

// One representative course per real subject area on Scrbb. Links straight
// to a course rather than a filtered list, since the site doesn't have
// category pages yet.
const SUBJECTS: Subject[] = [
  {
    title: "Money & Business",
    tagline: "Accounting, OHADA and running the numbers",
    color: "#16A34A",
    icon: "calculator",
    href: "/courses/accounting-basics",
  },
  {
    title: "AI Skills",
    tagline: "Practical AI for business and creators",
    color: "#5B4BFF",
    icon: "sparkles",
    href: "/courses/ai-for-business",
  },
  {
    title: "Cyber Security",
    tagline: "From the basics to your first job",
    color: "#0284C7",
    icon: "lock-closed",
    href: "/courses/intro-to-cyber-security",
  },
  {
    title: "Stay Safe Online",
    tagline: "Protect your phone and mobile money",
    color: "#0EA5A4",
    icon: "shield-checkmark",
    href: "/courses/stay-safe-online",
  },
];

export default function BrowseSubjects() {
  return (
    <section className="sb-section" id="subjects">
      <div className="sb-wrap">
        <div className="sb-head">
          <h2>Pick a subject, start today.</h2>
          <p>Every subject has a free course to try first.</p>
        </div>

        <ul className="sb-subjects">
          {SUBJECTS.map((subj) => (
            <li key={subj.title}>
              <Link href={subj.href} prefetch={false} className="sb-subject" style={{ "--tile": subj.color } as React.CSSProperties}>
                <span className="sb-subject__icon">
                  <CoverIcon name={subj.icon} size={26} color="#fff" />
                </span>
                <span className="sb-subject__title">{subj.title}</span>
                <span className="sb-subject__tagline">{subj.tagline}</span>
                <span className="sb-subject__arrow" aria-hidden="true">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
