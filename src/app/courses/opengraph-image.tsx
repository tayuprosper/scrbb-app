import { SHARE_SIZE, shareImage } from "@/lib/shareImage";

export const alt = "Scrbb courses: practical skills for Cameroon";
export const size = SHARE_SIZE;
export const contentType = "image/png";

export default function Image() {
  return shareImage({
    title: "Learn practical skills in Cameroon, on your phone.",
    label: "AI · Accounting · Cyber security · Websites",
    color: "#5B4BFF",
  });
}
