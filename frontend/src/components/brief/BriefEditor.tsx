"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import type { Brief, RequirementStatus } from "@/types";
import { completeBrief, updateBriefRequirements } from "@/services/brief.service";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/use-auth";
import { ClarificationList } from "@/components/clarification/ClarificationList";
import { COMPLETE_REQUEST_COST } from "@/lib/constants";

const GROUPS: Array<{ status: RequirementStatus; label: string }> = [
  { status: "confirmed", label: "Confirmed" },
  { status: "unclear", label: "Needs clarification" },
  { status: "missing", label: "Not specified" },
];

export function BriefEditor({ initialBrief }: { initialBrief: Brief }) {
  const { user, updateUser } = useAuth();
  const [brief, setBrief] = useState(initialBrief);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [completionBusy, setCompletionBusy] = useState(false);
  const latestRequirements = useRef(initialBrief.requirements);
  const saveQueue = useRef<Promise<void>>(Promise.resolve());

  function changeAnswer(id: string, answer: string) {
    const requirements = latestRequirements.current.map(item => item.id === id ? { ...item, answer } : item);
    latestRequirements.current = requirements;
    setBrief(current => ({ ...current, requirements }));
  }

  function saveAnswer(): Promise<void> {
    setError("");
    if (!user) {
      const missingUserError = new Error("Log in to save your edits.");
      setError(missingUserError.message);
      return Promise.reject(missingUserError);
    }
    const requirements = latestRequirements.current;
    const pendingSave = saveQueue.current.then(async () => {
      const saved = await updateBriefRequirements(user.id, brief.id, requirements);
      if (latestRequirements.current === requirements) {
        latestRequirements.current = saved.requirements;
        setBrief(current => ({
          ...current,
          requirements: saved.requirements,
          completion: saved.completion,
        }));
      }
    });
    saveQueue.current = pendingSave.catch(caught => {
      setError(caught instanceof Error ? caught.message : "Could not save your edit.");
    });
    return pendingSave;
  }

  async function copy() {
    const content = [
      `Project brief: ${brief.title}`,
      "",
      ...(brief.completion ? [
        "AI-completed request draft (suggestions are unconfirmed):",
        brief.completion.draft,
        "",
        "Suggestions to confirm with the client:",
        ...brief.completion.suggestions.map(item => `- ${item.area}: ${item.suggestion} (${item.reason})`),
        "",
      ] : []),
      ...GROUPS.flatMap(group => {
        const rows = brief.requirements.filter(item => item.status === group.status);
        return rows.length ? [group.label, ...rows.map(item =>
          `- ${item.area}: ${item.answer || item.quote || item.question}`)] : [];
      }),
    ].join("\n");
    try {
      await navigator.clipboard.writeText(content);
      setNotice("Brief copied to clipboard.");
    } catch { setError("Clipboard access was blocked by the browser."); }
  }

  async function completeRequest() {
    if (!user || completionBusy || brief.completion) return;
    setError("");
    setNotice("");
    setCompletionBusy(true);
    try {
      await saveAnswer();
      const result = await completeBrief(user.id, brief.id);
      updateUser({ ...user, ...result.user });
      latestRequirements.current = result.brief.requirements;
      setBrief(result.brief);
      setNotice("Draft completed. Suggested details are not confirmed until the client agrees.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not complete this request.");
    } finally {
      setCompletionBusy(false);
    }
  }

  return (
    <div className="brief-layout">
      <section className="brief-main">
        <div className="page-heading">
          <div><p className="eyebrow">PROJECT BRIEF</p><h1>{brief.title}</h1><p className="subtle">Generated from the original client request.</p></div>
          <div className="brief-actions">
            {!brief.completion && <Button
              variant="primary"
              disabled={completionBusy || !user || user.tokens < COMPLETE_REQUEST_COST}
              onClick={() => void completeRequest()}
            >
              {completionBusy ? "Completing…" : `Complete request · ${COMPLETE_REQUEST_COST} tokens`}
            </Button>}
            <Button onClick={() => void copy()}>Copy brief</Button>
          </div>
        </div>
        {!brief.completion && user && user.tokens < COMPLETE_REQUEST_COST && (
          <p className="completion-cost-hint">
            You need {COMPLETE_REQUEST_COST} tokens to complete this request. <Link href="/wallet">Add tokens</Link>
          </p>
        )}
        {brief.completion && <section className="completion-card" aria-label="AI-completed request draft">
          <div className="completion-heading">
            <span className="eyebrow">AI-COMPLETED REQUEST · DRAFT</span>
            <span className="completion-label">Suggestions are unconfirmed</span>
          </div>
          <p className="completion-draft">{brief.completion.draft}</p>
          <p className="completion-refresh-hint">
            Editing a clarification clears this draft; completing it again uses 15 tokens.
          </p>
          {brief.completion.suggestions.length > 0 && <div className="completion-suggestions">
            <h3>Suggestions to confirm with the client</h3>
            <ul>{brief.completion.suggestions.map((item, index) => (
              <li key={`${item.area}-${index}`}>
                <strong>{item.area}:</strong> {item.suggestion}
                <span>{item.reason}</span>
              </li>
            ))}</ul>
          </div>}
        </section>}
        <div className="source-card"><span className="eyebrow">ORIGINAL REQUEST</span><p>{brief.request}</p></div>
        {GROUPS.map(group => {
          const items = brief.requirements.filter(item => item.status === group.status);
          if (!items.length) return null;
          return <section className={`requirement-group ${group.status}`} key={group.status}>
            <div className="group-heading"><span className="status-dot" /><h2>{group.label}</h2><span className="count">{items.length}</span></div>
            <ClarificationList
              items={items}
              label={group.label}
              onAnswer={changeAnswer}
              onSaveAnswer={saveAnswer}
              disabled={completionBusy}
            />
          </section>;
        })}
        {notice && <p className="success-message" role="status">{notice}</p>}
        {error && <p className="form-error" role="alert">{error}</p>}
      </section>
    </div>
  );
}
