import { IoPlay, IoShieldCheckmark } from "react-icons/io5";
import ModuleCover from "./ModuleCover";
import RoadRow from "./RoadRow";

// A clean, chrome-less preview of what learning on Scrbb actually looks
// like in the browser — no phone bezel, no status bar.
export default function ProductPreview() {
  return (
    <div className="sb-preview" role="img" aria-label="A lesson in progress on Scrbb, with the next course below it">
      <div className="sb-preview__bar" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>

      <div className="sb-preview__body">
        <div className="sb-preview__current">
          <div className="sb-preview__current-top">
            <div>
              <p className="sb-preview__label">Continue · Accounting Basics</p>
              <p className="sb-preview__current-title">The Cash Book: Recording Money In and Out</p>
              <p className="sb-preview__current-meta">Lesson 2 of 8 · 7 min</p>
            </div>
            <span className="sb-preview__play">
              <IoPlay />
            </span>
          </div>
          <RoadRow total={8} done={1} onDark animate delay={500} />
        </div>

        <div className="sb-preview__essential">
          <span className="sb-preview__essential-icon">
            <IoShieldCheckmark />
          </span>
          <div>
            <p className="sb-preview__essential-kicker">Everyone should take this · Free</p>
            <p className="sb-preview__essential-title">Stay Safe Online</p>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 44 }}>
            <ModuleCover color="#5B4BFF" icon="sparkles" height={44} radius={12} />
          </div>
          <div>
            <p style={{ fontWeight: 700, fontSize: 14 }}>
              AI for Business <span className="sb-pro">Pro</span>
            </p>
            <p style={{ fontSize: 12, color: "var(--muted)" }}>3 of 10 lessons · 30%</p>
          </div>
        </div>
      </div>
    </div>
  );
}
