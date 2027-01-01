"use client";

import Link from "next/link";
import { AuthFrame } from "@/components/authentication/AuthFrame";

export default function ForgotPasswordPage() {
  return <AuthFrame><section className="auth-card">
    <span className="eyebrow">ACCOUNT RECOVERY</span><h1>Password recovery</h1><p className="subtle">Email delivery has not been configured for this backend yet.</p>
    <div className="notice-card"><b>Password reset is unavailable</b><p>Use a different account or contact the workspace administrator. No reset email has been sent.</p></div>
    <p className="auth-bottom"><Link href="/login">← Back to log in</Link></p>
  </section></AuthFrame>;
}
