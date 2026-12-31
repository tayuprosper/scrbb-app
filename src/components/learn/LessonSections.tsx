import type { Section } from "@/lib/sections";

// Adapted from admin/src/components/lesson-preview.tsx (same section types,
// restyled with the website's CSS tokens instead of Tailwind classes).
export default function LessonSections({ sections }: { sections: Section[] }) {
  return (
    <>
      {sections.map((section, i) => (
        <SectionView key={i} section={section} />
      ))}
    </>
  );
}

function SectionView({ section }: { section: Section }) {
  switch (section.type) {
    case "hook":
      return (
        <div className="lp-hook">
          <p>{section.text}</p>
        </div>
      );

    case "content":
      return (
        <div>
          {section.heading && <h3 className="lp-content-heading">{section.heading}</h3>}
          <p className="lp-body-text">{section.text}</p>
        </div>
      );

    case "image":
      return (
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={section.url} alt="" className="lp-lesson-image" />
          {section.caption && (
            <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 8, textAlign: "center" }}>{section.caption}</p>
          )}
        </div>
      );

    case "example":
      return (
        <div className="lp-example">
          <div className="lp-example__head">
            <span aria-hidden="true">💡</span>
            Real example
          </div>
          <p className="lp-body-text" style={{ marginTop: 10 }}>
            {section.text}
          </p>
        </div>
      );

    case "key_points":
      return (
        <div className="lp-keypoints">
          <p className="lp-keypoints__title">Remember this</p>
          {section.items.map((item, i) => (
            <div key={i} className="lp-keypoints__item">
              <span aria-hidden="true">✅</span>
              <p className="lp-body-text" style={{ marginTop: 0, flex: 1 }}>
                {item}
              </p>
            </div>
          ))}
        </div>
      );

    default:
      return null;
  }
}
