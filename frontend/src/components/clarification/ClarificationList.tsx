"use client";

import { useEffect, useRef, useState } from "react";
import type { Requirement } from "@/types";

function AnswerInput({ item, onChange, onCommit, disabled }: {
  item: Requirement;
  onChange: (id: string, answer: string) => void;
  onCommit: (id: string, answer: string) => Promise<void>;
  disabled: boolean;
}) {
  const [value, setValue] = useState(item.answer);
  const lastSavedValue = useRef(item.answer);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (document.activeElement !== inputRef.current) {
      setValue(item.answer);
      lastSavedValue.current = item.answer;
    }
  }, [item.answer]);

  return <input
    ref={inputRef}
    aria-label={`${item.area} answer`}
    placeholder="Add an answer or decision"
    disabled={disabled}
    value={value}
    onChange={event => {
      setValue(event.target.value);
      onChange(item.id, event.target.value);
    }}
    onBlur={() => {
      if (value !== lastSavedValue.current) {
        const answer = value;
        void onCommit(item.id, answer).then(() => {
          lastSavedValue.current = answer;
        }).catch(() => undefined);
      }
    }}
  />;
}

export function ClarificationList({ items, label, onAnswer, onSaveAnswer, disabled = false }: {
  items: Requirement[];
  label: string;
  onAnswer: (id: string, answer: string) => void;
  onSaveAnswer: (id: string, answer: string) => Promise<void>;
  disabled?: boolean;
}) {
  return (
    <div className="requirement-list">
      {items.map(item => (
        <article className="requirement-card" key={item.id}>
          <div className="requirement-title"><h3>{item.area}</h3><span>{label}</span></div>
          {item.status === "confirmed" ? (
            <p className="requirement-answer">{item.answer || item.quote || "Confirmed in the original request."}</p>
          ) : <>
            {item.quote && <blockquote>“{item.quote}”</blockquote>}
            <p className="subtle">{item.question}</p>
            <AnswerInput item={item} onChange={onAnswer} onCommit={onSaveAnswer} disabled={disabled} />
          </>}
        </article>
      ))}
    </div>
  );
}
