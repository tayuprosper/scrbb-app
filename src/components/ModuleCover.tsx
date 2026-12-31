import { CoverIcon } from "@/lib/icon-map";

type Props = {
  color: string;
  icon: string | null | undefined;
  height?: number;
  radius?: number;
};

// A flat colour tile with a centred glyph. No ornamentation — the colour
// and icon alone are enough to tell modules apart.
export default function ModuleCover({ color, icon, height = 140, radius = 18 }: Props) {
  const badge = Math.round(height * 0.5);
  return (
    <div className="sb-cover" style={{ height, borderRadius: radius, background: color }}>
      <span
        className="sb-cover__badge"
        style={{ width: badge, height: badge, borderRadius: Math.round(height * 0.16) }}
      >
        <CoverIcon name={icon} size={Math.round(height * 0.26)} color="#fff" />
      </span>
    </div>
  );
}
