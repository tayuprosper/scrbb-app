import Link from "next/link";
import { COURSES } from "@/lib/courseSeo";
import ModuleCover from "./ModuleCover";

export default function Courses() {
  return (
    <section className="sb-section sb-section--tint" id="courses">
      <div className="sb-wrap">
        <div className="sb-head">
          <h2>Start with these courses.</h2>
          <p>New courses are added regularly, and you can try every one for free. Tap a course to see what it covers.</p>
        </div>

        <ul className="sb-courses">
          {COURSES.map((c) => (
            <li key={c.slug} className={`sb-course${c.comingSoon ? " is-soon" : ""}`}>
              <div className="sb-course__cover">
                <ModuleCover color={c.color} icon={c.icon} height={150} />
                {c.comingSoon && <span className="sb-course__soon">Coming soon</span>}
              </div>
              <div className="sb-course__body">
                <div className="sb-course__title">
                  <h3>
                    <Link href={`/courses/${c.slug}`} prefetch={false}>
                      {c.title}
                    </Link>
                  </h3>
                  <span className={c.plan === "pro" ? "sb-pro" : "sb-free"}>
                    {c.plan === "pro" ? "Pro" : "Free"}
                  </span>
                </div>
                <p>{c.blurb}</p>
                <p className="sb-course__meta">
                  {c.comingSoon
                    ? "Being written now"
                    : `${c.lessons ? `${c.lessons.length} lessons` : "Short lessons"}${c.plan === "pro" ? " · first 3 free" : ""}`}
                </p>
              </div>
            </li>
          ))}
        </ul>
        <p className="sb-courses__all">
          <Link className="sb-link" href="/courses">
            See all courses
          </Link>
        </p>
      </div>
    </section>
  );
}
