import React from "react";
import { API_BASE_URL } from "../../config";
import { currency, estimate, rejection } from "../Design";
import { MessageForm } from "./ProcessingView";

export default function DecisionScreen({
  sessionState,
  onRestart,
  history = [],
  onSendMessage,
  busy,
}) {
  const reason = rejection(sessionState);
  const profile = sessionState?.profile || {};
  const amount = profile.approved_amount ?? profile.loan_amount;
  const emi = profile.monthly_emi ?? estimate(amount, profile.tenure_months);
  const messages = history.filter(
    (m) =>
      m.content &&
      !/Start Application|Agent Action|(?:KYC|CreditBureau|Document|Eligibility)Agent/.test(
        m.content,
      ),
  );
  return (
    <section className="decision reveal">
      <div className="glass summary tilt">
        <div className="eyebrow">
          {reason ? "APPLICATION UPDATE" : "SANCTION SUMMARY"}
        </div>
        {reason ? (
          <>
            <h1>Thank you for applying.</h1>
            <p>
              We couldn’t approve this application. Review the reason below
              before applying again.
            </p>
            <div className="notice">
              <small>Reason code</small>
              <p>{reason}</p>
            </div>
            <p>
              Check that your identity and income details are accurate. Review
              the amount and tenure for your next application.
            </p>
          </>
        ) : (
          <>
            <div className="confetti" aria-hidden="true">
              ✦　·　✧　·　✦
            </div>
            <h1>Your loan is approved.</h1>
            <p>Approved amount</p>
            <strong>{currency(amount)}</strong>
            <dl>
              <dt>Tenure</dt>
              <dd>{profile.tenure_months} months</dd>
              <dt>Annual rate</dt>
              <dd>12%</dd>
              <dt>
                {profile.monthly_emi == null
                  ? "Estimated monthly EMI"
                  : "Monthly EMI"}
              </dt>
              <dd>{currency(emi)}</dd>
            </dl>
            {sessionState.sanction_url && (
              <a
                className="primary"
                href={API_BASE_URL + sessionState.sanction_url}
                target="_blank"
                rel="noreferrer"
              >
                Download sanction letter (PDF) ↗
              </a>
            )}
          </>
        )}
        <button disabled={busy} onClick={onRestart}>
          Return to Dashboard
        </button>
      </div>
      {!reason && (
        <details className="glass drawer">
          <summary>Ask about your offer</summary>
          <div className="logs" role="log">
            {messages.map((m, i) => (
              <p key={i}>
                <b>{m.role === "user" ? "You" : "ROVEXA"}</b>
                <br />
                {m.content}
              </p>
            ))}
          </div>
          <MessageForm onSend={onSendMessage} busy={busy} />
        </details>
      )}
    </section>
  );
}
