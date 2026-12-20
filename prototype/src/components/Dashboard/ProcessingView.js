import React, { useState } from "react";

export function MessageForm({ onSend, busy }) {
  const [text, setText] = useState("");
  return (
    <form
      className="reply"
      onSubmit={async (e) => {
        e.preventDefault();
        if (text.trim() && (await onSend(text.trim())) !== false) setText("");
      }}
    >
      <label>
        Your message
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type your question or reply…"
          required
        />
      </label>
      <button disabled={busy || !text.trim()}>Send →</button>
    </form>
  );
}

const agents = [
  ["Orchestrator", "session_id"],
  ["KYC Agent", "kyc_verified"],
  ["Credit Bureau", "credit_bureau_checked"],
  ["Eligibility", "eligibility_run"],
  ["Sanction Document", "sanction_generated"],
];
export default function ProcessingView({
  history = [],
  state,
  busy,
  onSendMessage,
}) {
  return (
    <section className="reveal">
      <div className="eyebrow">APPLICATION ACTIVITY</div>
      <h1>Agent workspace</h1>
      <div className="split">
        <article className="glass">
          <div className="network" aria-hidden="true">
            <i />
            <i />
            <b>R</b>
            {agents.map(([name, flag]) => (
              <span
                key={flag}
                className="satellite"
                data-reported={Boolean(state?.[flag])}
              >
                {name}
              </span>
            ))}
          </div>
          <h2>Verification pipeline</h2>
          <ol className="pipeline">
            {agents.map(([name, flag]) => (
              <li key={flag} data-done={Boolean(state?.[flag])}>
                <b>{name}</b>
                <small>
                  {state?.[flag]
                    ? flag === "session_id"
                      ? "Connected"
                      : "Reported"
                    : "Awaiting update"}
                </small>
              </li>
            ))}
          </ol>
        </article>
        <article className="glass">
          <h2>Activity log</h2>
          <div role="log" className="logs">
            {history
              .filter((m) => !m.content?.startsWith("Start Application"))
              .map((m, i) => (
                <p key={i}>{m.content}</p>
              ))}
          </div>
          {busy ? (
            <p role="status">Waiting for the next agent update…</p>
          ) : (
            <MessageForm onSend={onSendMessage} busy={busy} />
          )}
        </article>
      </div>
    </section>
  );
}
