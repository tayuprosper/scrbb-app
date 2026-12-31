import { COURSES, LIVE_COURSES } from "@/lib/courseSeo";

// Real numbers only, derived from the course catalogue itself — no
// fabricated ratings or learner counts.
export default function Stats() {
  const courseCount = LIVE_COURSES.length;
  const freeCount = LIVE_COURSES.filter((c) => c.plan === "free").length;
  const lessonCount = COURSES.reduce((sum, c) => sum + (c.lessons?.length ?? 0), 0);

  const items = [
    { value: `${courseCount}`, label: "courses, and growing" },
    { value: `${freeCount}`, label: "fully free courses" },
    { value: `${lessonCount}+`, label: "short lessons" },
  ];

  return (
    <section className="sb-stats">
      <div className="sb-wrap sb-stats__row">
        {items.map((it) => (
          <div key={it.label} className="sb-stats__item">
            <p className="sb-stats__value">{it.value}</p>
            <p className="sb-stats__label">{it.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
