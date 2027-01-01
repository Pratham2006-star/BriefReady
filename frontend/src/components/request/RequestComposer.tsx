"use client";

import { useState, type FormEvent } from "react";
import { ANALYSIS_COST } from "@/lib/constants";
import { ApiError } from "@/services/api-client";
import { Button } from "@/components/ui/Button";
import { UploadNotice } from "@/components/upload/UploadNotice";

export function RequestComposer({ tokens, onAnalyze }: { tokens: number; onAnalyze: (text: string) => Promise<void> }) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!text.trim()) { setError("Paste the client's request first."); return; }
    setBusy(true);
    setError("");
    try { await onAnalyze(text.trim()); }
    catch (caught) {
      setError(caught instanceof ApiError && caught.code === "NO_TOKENS"
        ? "You need more tokens to analyse this request."
        : caught instanceof Error ? caught.message : "Analysis failed. Please try again.");
    } finally { setBusy(false); }
  }

  return (
    <form className="request-form" onSubmit={submit}>
      <label className="field" htmlFor="client-request">Client request</label>
      <textarea id="client-request" rows={6} maxLength={12000} placeholder="Paste the message here. We’ll separate what’s confirmed, unclear, and missing." value={text} onChange={event => setText(event.target.value)} />
      <UploadNotice />
      <div className="request-foot">
        <span className="subtle">Your request is sent to the backend for analysis. File uploads are not enabled yet.</span>
        <Button variant="primary" disabled={busy || !text.trim()}>{busy ? "Analysing…" : `Analyse · ${ANALYSIS_COST} tokens`}</Button>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
    </form>
  );
}
