import type { Metadata } from "next";
import { AuthProvider } from "@/lib/useAuth";
import LearnNav from "@/components/learn/LearnNav";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function LearnLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="sb-page lp-app">
      <AuthProvider>
        <LearnNav />
        <main className="lp-main">{children}</main>
      </AuthProvider>
    </div>
  );
}
