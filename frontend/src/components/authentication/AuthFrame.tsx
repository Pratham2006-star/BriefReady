import Link from "next/link";
import type { ReactNode } from "react";

export function AuthFrame({ children }: { children: ReactNode }) {
  return (
    <main className="auth-page">
      <Link href="/" className="brand"><span className="brand-mark">B</span> BriefReady</Link>
      {children}
    </main>
  );
}
