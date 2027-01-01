"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Field } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { AuthFrame } from "@/components/authentication/AuthFrame";

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (name.trim().length < 2) { setError("Enter your name."); return; }
    if (password.length < 8) { setError("Use at least 8 characters for your password."); return; }
    setBusy(true);
    setError("");
    try {
      await register(name.trim(), email.trim().toLowerCase(), password);
      router.replace("/dashboard");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Registration failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return <AuthFrame><section className="auth-card">
    <span className="eyebrow">GET STARTED</span><h1>Make space for clarity.</h1><p className="subtle">Create your workspace. Your first 50 analysis tokens are on us.</p>
    <form className="form-stack" onSubmit={submit}><Field label="Your name" placeholder="How should we call you?" autoComplete="name" required maxLength={80} value={name} onChange={event => setName(event.target.value)} /><Field label="Email address" type="email" placeholder="you@example.com" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} /><Field label="Password" type="password" placeholder="At least 8 characters" autoComplete="new-password" minLength={8} required value={password} onChange={event => setPassword(event.target.value)} />{error && <p className="form-error" role="alert">{error}</p>}<Button variant="primary" disabled={busy}>{busy ? "Creating account…" : <>Create account <span>→</span></>}</Button></form>
    <p className="auth-bottom">Already have an account? <Link href="/login">Log in</Link></p>
  </section></AuthFrame>;
}
