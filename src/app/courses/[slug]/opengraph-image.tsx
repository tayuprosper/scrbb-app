import { COURSES, getCourse } from "@/lib/courseSeo";
import { SHARE_SIZE, shareImage } from "@/lib/shareImage";

export const alt = "A course on Scrbb";
export const size = SHARE_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return COURSES.map((c) => ({ slug: c.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const c = getCourse((await params).slug);
  const label = c?.comingSoon ? "Coming soon" : c?.plan === "free" ? "Free course" : "First 3 lessons free";
  return shareImage({
    title: c?.heading ?? "Practical skills for Cameroon",
    label: c ? `${c.title} · ${label}` : "Scrbb",
    color: c?.color ?? "#5B4BFF",
  });
}
