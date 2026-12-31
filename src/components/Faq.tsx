import { IoChevronDown } from "react-icons/io5";

const QA = [
  {
    q: "Is Scrbb free?",
    a: "Yes. Creating an account is free, free courses are free in full, and you can read the first 3 lessons of every Pro course without paying. Scrbb Pro unlocks everything else.",
  },
  {
    q: "Do I need to download anything?",
    a: "No. Scrbb runs right in your browser on your phone or computer. Create an account and your first lesson is one tap away.",
  },
  {
    q: "Do I need internet to learn?",
    a: "Yes, Scrbb needs a connection to open lessons. They are mostly text, so they use far less data than video courses.",
  },
  {
    q: "Do I get a certificate?",
    a: "Not yet. Today Scrbb keeps a record of the lessons and quizzes you've passed. We'll say so here if certificates are added.",
  },
  {
    q: "How do I pay for Pro?",
    a: "On Scrbb, go to Scrbb Pro, choose monthly, 3 months or yearly, and enter your MTN Mobile Money or Orange Money number. Approve the prompt on your phone and Pro starts straight away.",
  },
  {
    q: "What happens to my progress if my Pro plan ends?",
    a: "You keep everything you've completed. You just can't open new Pro lessons until you renew.",
  },
  {
    q: "Is there still an Android app?",
    a: "Yes, for people who prefer it. Everything on the app is also on the website now, and the two stay in sync since they share the same account.",
  },
];

export default function Faq() {
  return (
    <section className="sb-section sb-section--tint" id="faq">
      <div className="sb-wrap sb-faq">
        <div className="sb-head">
          <h2>Questions people ask.</h2>
        </div>
        <div className="sb-faq__list">
          {QA.map((item) => (
            <details key={item.q} className="sb-faq__item">
              <summary>
                {item.q}
                <IoChevronDown aria-hidden="true" />
              </summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
