import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// The picture shown when a link is shared on WhatsApp, Facebook, X...
export const SHARE_SIZE = { width: 1200, height: 630 };

export async function shareImage({ title, label, color }: { title: string; label: string; color: string }) {
  const nunito = await readFile(join(process.cwd(), "src/fonts/nunito-900.ttf"));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: color,
          color: "#fff",
          fontFamily: "Nunito",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", fontSize: 48 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 84,
              height: 84,
              marginRight: 24,
              borderRadius: 24,
              background: "#fff",
              color,
              fontSize: 56,
            }}
          >
            S
          </div>
          Scrbb
        </div>
        <div style={{ display: "flex", fontSize: 84, lineHeight: 1.05, letterSpacing: -2 }}>{title}</div>
        <div style={{ display: "flex", fontSize: 38 }}>{label}</div>
      </div>
    ),
    { ...SHARE_SIZE, fonts: [{ name: "Nunito", data: nunito, weight: 900 }] },
  );
}
