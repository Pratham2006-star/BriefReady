"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Field } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { AuthFrame } from "@/components/authentication/AuthFrame";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (password.length < 8) { setError("Password must be at least 8 characters."); return; }
    setBusy(true);
    setError("");
    try {
      await login(email.trim().toLowerCase(), password);
      router.replace("/dashboard");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Login failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return <AuthFrame><section className="auth-card">
    <span className="eyebrow">WELCOME BACK</span><h1>Good to see you.</h1><p className="subtle">Log in to pick up where you left off.</p>
    <form className="form-stack" onSubmit={submit}><Field label="Email address" type="email" placeholder="you@example.com" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} /><Field label="Password" type="password" placeholder="Your password" autoComplete="current-password" minLength={8} required value={password} onChange={event => setPassword(event.target.value)} /><div className="form-between"><span>Secure account sign-in</span><Link href="/forgot-password">Forgot password?</Link></div>{error && <p className="form-error" role="alert">{error}</p>}<Button variant="primary" disabled={busy}>{busy ? "Logging in…" : <>Log in <span>→</span></>}</Button></form>
    <p className="auth-bottom">New to BriefReady? <Link href="/register">Create an account</Link></p>
  </section></AuthFrame>;
}
