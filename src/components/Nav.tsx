import Link from "next/link";
import AuthNavCta from "./AuthNavCta";
import Logo from "./Logo";

const LINKS = [
  { href: "/#how", label: "How it works" },
  { href: "/courses", label: "Courses" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#faq", label: "FAQ" },
];

export default function Nav() {
  return (
    <header className="sb-nav">
      <div className="sb-wrap sb-nav__inner">
        <Logo />
        <nav className="sb-nav__links" aria-label="Main">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className={l.href === "/courses" ? "is-main" : undefined}>
              {l.label}
            </a>
          ))}
          <Link href="/login">Log in</Link>
        </nav>
        <AuthNavCta />
      </div>
    </header>
  );
}
