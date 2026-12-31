type Mood = "idle" | "happy" | "thinking";

// Scrbb's companion — a simple round bird that keeps you company through
// onboarding, the same role Duolingo's owl plays. Pure SVG, no image asset.
export default function Mascot({
  size = 96,
  mood = "idle",
  bounce = true,
}: {
  size?: number;
  mood?: Mood;
  bounce?: boolean;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      className={bounce ? "sb-mascot sb-mascot--bounce" : "sb-mascot"}
      role="img"
      aria-label="Scrbb's mascot"
    >
      {/* Shadow */}
      <ellipse cx="60" cy="110" rx="26" ry="6" fill="rgba(27,27,47,0.08)" />

      {/* Body */}
      <circle cx="60" cy="62" r="42" fill="var(--primary)" />

      {/* Belly */}
      <ellipse cx="60" cy="74" rx="26" ry="20" fill="rgba(255,255,255,0.18)" />

      {/* Wings */}
      <ellipse cx="22" cy="66" rx="10" ry="16" fill="var(--primary-dark)" transform="rotate(-18 22 66)" />
      <ellipse cx="98" cy="66" rx="10" ry="16" fill="var(--primary-dark)" transform="rotate(18 98 66)" />

      {/* Eyes */}
      {mood === "thinking" ? (
        <>
          <path d="M40 54 q6 -6 12 0" stroke="#1b1b2f" strokeWidth="4" fill="none" strokeLinecap="round" />
          <circle cx="78" cy="55" r="5" fill="#1b1b2f" />
        </>
      ) : (
        <>
          <circle cx="42" cy="55" r="5" fill="#1b1b2f" />
          <circle cx="78" cy="55" r="5" fill="#1b1b2f" />
        </>
      )}

      {/* Beak */}
      <path d="M52 66 q8 10 16 0 q-8 6 -16 0 Z" fill="var(--streak)" />

      {/* Cheeks (happy mood only) */}
      {mood === "happy" && (
        <>
          <circle cx="32" cy="64" r="5" fill="var(--streak)" opacity="0.5" />
          <circle cx="88" cy="64" r="5" fill="var(--streak)" opacity="0.5" />
        </>
      )}

      {/* Tuft */}
      <path d="M52 20 q8 -14 16 0 q-8 -4 -16 0 Z" fill="var(--streak)" />
    </svg>
  );
}
