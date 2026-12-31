type Pose = "idle" | "walk" | "happy" | "thinking";

// Scrbb's companion bird — keeps you company through onboarding, the same
// role Duolingo's owl plays. Artwork lives in /public/mascot/*.png.
const ASPECT: Record<Pose, number> = {
  idle: 904 / 820,
  walk: 703 / 800,
  happy: 757 / 799,
  thinking: 621 / 858,
};

export default function Mascot({
  size = 96,
  pose = "idle",
  bounce = true,
}: {
  size?: number;
  pose?: Pose;
  bounce?: boolean;
}) {
  const height = Math.round(size / ASPECT[pose]);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/mascot/${pose}.png`}
      alt=""
      width={size}
      height={height}
      className={bounce ? "sb-mascot sb-mascot--bounce" : "sb-mascot"}
      style={{ display: "block", margin: "0 auto" }}
    />
  );
}
