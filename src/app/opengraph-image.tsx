import { SHARE_SIZE, shareImage } from "@/lib/shareImage";

export const alt = "Scrbb: learn skills that pay, five minutes at a time";
export const size = SHARE_SIZE;
export const contentType = "image/png";

export default function Image() {
  return shareImage({
    title: "Learn skills that pay, five minutes at a time.",
    label: "Made for Cameroon · Free Android app",
    color: "#5B4BFF",
  });
}
