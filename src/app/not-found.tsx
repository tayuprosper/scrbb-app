import type { Metadata } from "next";
import Footer from "@/components/Footer";
import GameButton from "@/components/GameButton";
import Nav from "@/components/Nav";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="sb-page">
      <Nav />
      <main className="sb-section">
        <div className="sb-wrap">
          <div className="sb-head">
            <h1>We couldn&apos;t find that page.</h1>
            <p>The link may be old or mistyped. Our courses are all in one place.</p>
          </div>
          <GameButton href="/courses">See all courses</GameButton>
        </div>
      </main>
      <Footer />
    </div>
  );
}
