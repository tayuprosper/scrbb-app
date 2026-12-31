"use client";

import { useMemo, useState } from "react";
import { IoClose, IoSearch } from "react-icons/io5";
import type { Course } from "@/lib/courseSeo";
import { CourseCard } from "./CoursesShell";
import s from "./courses.module.css";

const LEVELS: Course["level"][] = ["Beginner", "Intermediate"];

export default function CoursesExplorer({ courses }: { courses: Course[] }) {
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState<Course["level"] | null>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return courses.filter((c) => {
      if (level && c.level !== level) return false;
      if (!q) return true;
      const haystack = [c.title, c.blurb, ...(c.lessons ?? []), ...(c.topics ?? [])].join(" ").toLowerCase();
      return haystack.includes(q);
    });
  }, [courses, query, level]);

  return (
    <>
      <div className={s.toolbar}>
        <div className={s.search}>
          <IoSearch aria-hidden="true" />
          <input
            placeholder="Search courses and lessons"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button onClick={() => setQuery("")} aria-label="Clear search" className={s.searchClear}>
              <IoClose aria-hidden="true" />
            </button>
          )}
        </div>

        <div className={s.filters}>
          <button
            className={`${s.filterChip} ${level === null ? s.filterChipActive : ""}`}
            onClick={() => setLevel(null)}
          >
            All
          </button>
          {LEVELS.map((l) => (
            <button
              key={l}
              className={`${s.filterChip} ${level === l ? s.filterChipActive : ""}`}
              onClick={() => setLevel(level === l ? null : l)}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      {results.length === 0 ? (
        <p className={s.noResults}>Nothing found for &quot;{query}&quot;.</p>
      ) : (
        <ul className={s.grid}>
          {results.map((c) => (
            <CourseCard key={c.slug} c={c} headingLevel={2} />
          ))}
        </ul>
      )}
    </>
  );
}
