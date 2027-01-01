"use client";

import { useState, type FormEvent } from "react";
import type { Project } from "@/types";
import { Button } from "@/components/ui/Button";
import { Field, TextAreaField } from "@/components/ui/Field";

export function ProjectForm({ onSubmit }: { onSubmit: (data: Pick<Project, "name" | "client" | "description">) => Promise<void> }) {
  const [name, setName] = useState("");
  const [client, setClient] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) { setError("Enter a project name."); return; }
    setBusy(true);
    setError("");
    try { await onSubmit({ name: name.trim(), client: client.trim(), description: description.trim() }); }
    catch (caught) { setError(caught instanceof Error ? caught.message : "Could not save this project. Please try again."); }
    finally { setBusy(false); }
  }

  return (
    <form className="form-stack" onSubmit={submit}>
      <Field label="Project name" required maxLength={80} placeholder="e.g. Northstar website" value={name} onChange={event => setName(event.target.value)} />
      <Field label="Client (optional)" maxLength={100} placeholder="Client or team name" value={client} onChange={event => setClient(event.target.value)} />
      <TextAreaField label="Description (optional)" rows={3} maxLength={500} placeholder="What are you building?" value={description} onChange={event => setDescription(event.target.value)} />
      {error && <p className="form-error" role="alert">{error}</p>}
      <Button variant="primary" disabled={busy}>{busy ? "Creating…" : "Create project"}</Button>
    </form>
  );
}
