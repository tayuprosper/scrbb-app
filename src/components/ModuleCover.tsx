import { CoverIcon } from "@/lib/icon-map";

type Props = {
  color: string;
  icon: string | null | undefined;
  height?: number;
  radius?: number;
};

// Same cover as the app: colour block, soft circles, three dots, tilted white badge
export default function ModuleCover({ color, icon, height = 140, radius = 18 }: Props) {
  const badge = Math.round(height * 0.62);
  return (
    <div className="sb-cover" style={{ height, borderRadius: radius, background: color }}>
      <span className="sb-cover__big" style={{ width: height * 1.3, height: height * 1.3 }} />
      <span className="sb-cover__small" style={{ width: height * 0.5, height: height * 0.5 }} />
      <span className="sb-cover__dots">
        <i />
        <i />
        <i />
      </span>
      <span
        className="sb-cover__badge"
        style={{ width: badge, height: badge, borderRadius: Math.round(height * 0.2) }}
      >
        <CoverIcon name={icon} size={Math.round(height * 0.34)} color={color} />
      </span>
    </div>
  );
}
