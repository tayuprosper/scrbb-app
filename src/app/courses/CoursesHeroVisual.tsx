import type { Course } from "@/lib/courseSeo";
import { CoverIcon } from "@/lib/icon-map";
import s from "./courses.module.css";

// The visual side of the catalogue's mini-hero: a handful of real subject
// colours/icons plus real counts (no fabricated ratings or learner numbers).
export default function CoursesHeroVisual({ courses }: { courses: Course[] }) {
  const live = courses.filter((c) => !c.comingSoon);
  const freeCount = live.filter((c) => c.plan === "free").length;
  const lessonCount = courses.reduce((sum, c) => sum + (c.lessons?.length ?? 0), 0);
  const swatches = courses.slice(0, 6);

  return (
    <div className={s.heroVisual}>
      <div className={s.heroVisualSwatches}>
        {swatches.map((c) => (
          <span key={c.slug} className={s.heroVisualSwatch} style={{ background: c.color }}>
            <CoverIcon name={c.icon} size={20} color="#fff" />
          </span>
        ))}
      </div>
      <div className={s.heroVisualStats}>
        <div>
          <p className={s.heroVisualValue}>{live.length}</p>
          <p className={s.heroVisualLabel}>courses</p>
        </div>
        <div>
          <p className={s.heroVisualValue}>{freeCount}</p>
          <p className={s.heroVisualLabel}>free to start</p>
        </div>
        <div>
          <p className={s.heroVisualValue}>{lessonCount}+</p>
          <p className={s.heroVisualLabel}>lessons</p>
        </div>
      </div>
    </div>
  );
}
