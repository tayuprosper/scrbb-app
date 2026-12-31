"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { IoSchool } from "react-icons/io5";
import { createClient } from "@/lib/supabase/client";

// Client-side island so the rest of the marketing page (Nav included) can
// stay statically generated / ISR'd instead of becoming dynamic on every
// request just to know whether someone is logged in.
export default function AuthNavCta() {
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => setLoggedIn(Boolean(data.session)));
  }, []);

  return (
    <Link className="sb-nav__cta" href={loggedIn ? "/learn" : "/signup"}>
      <IoSchool aria-hidden="true" />
      {loggedIn ? "My learning" : "Start learning"}
    </Link>
  );
}
