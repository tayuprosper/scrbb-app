import { IoCheckmarkCircle } from "react-icons/io5";
import GameButton from "./GameButton";
import ProductPreview from "./ProductPreview";

export default function Hero() {
  return (
    <section className="sb-hero" id="top">
      <div className="sb-hero__glow" aria-hidden="true" />
      <div className="sb-wrap sb-hero__inner">
        <div className="sb-hero__copy">
          <h1 className="sb-hero__title">Learn skills that pay, five minutes at a time.</h1>
          <p className="sb-hero__lead">
            Short, practical lessons on money, AI, business, careers and staying safe online, written for
            Cameroon. Read a lesson, pass the quiz, move on to the next — right in your browser.
          </p>

          <div className="sb-hero__actions">
            <GameButton href="/signup" size="lg">
              Start learning free
            </GameButton>
            <a className="sb-link" href="#how">
              See how it works
            </a>
          </div>

          <p className="sb-hero__note">No install, no app store. Just sign up and start your first lesson.</p>
        </div>

        <div className="sb-hero__visual">
          <ProductPreview />
          <div className="sb-toast" aria-hidden="true">
            <IoCheckmarkCircle />
            <div>
              <strong>Quiz passed</strong>
              <span>5 of 5 correct</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
