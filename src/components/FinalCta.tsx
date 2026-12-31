import GameButton from "./GameButton";

// Closing call-to-action, shown at the bottom of the homepage and every
// /courses page. Replaces the old "download the APK" install walkthrough —
// Scrbb now runs straight in the browser, so there's nothing to install.
export default function FinalCta() {
  return (
    <section className="sb-section" id="get-started">
      <div className="sb-wrap">
        <div className="sb-cta">
          <h2>Your first lesson is five minutes away.</h2>
          <p>Create a free account and start with any free course today. No download required.</p>
          <GameButton href="/signup" variant="white" size="lg">
            Start learning free
          </GameButton>
        </div>
      </div>
    </section>
  );
}
