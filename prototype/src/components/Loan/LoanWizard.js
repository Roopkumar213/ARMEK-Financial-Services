import React, { useState } from "react";
import { currency, estimate } from "../Design";

function AmountField({ label, value, min, max, onChange }) {
  return (
    <div>
      <label>
        {label}
        <input
          required
          type="number"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </label>
      <input
        aria-label={label + " slider"}
        type="range"
        min={min}
        max={max}
        value={value || min}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
export default function LoanWizard({ onComplete }) {
  const [step, setStep] = useState(0);
  const [data, setData] = useState({
    amount: "100000",
    tenure: "12",
    income: "50000",
    pan: "",
  });
  const change = (key) => (value) =>
    setData((prev) => ({ ...prev, [key]: value }));
  const emi = estimate(data.amount, data.tenure);
  const total = emi && emi * data.tenure;
  const validPan = /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(data.pan);
  return (
    <section className="reveal">
      <div className="eyebrow">PERSONAL CREDIT</div>
      <h1>Loan application</h1>
      <div className="split">
        <form
          className="glass form"
          onSubmit={(e) => {
            e.preventDefault();
            if (step === 0) setStep(1);
            else onComplete(data);
          }}
        >
          <div className="steps">
            <b>01 · Loan details</b>
            <b className={step ? "" : "muted"}>02 · Your profile</b>
          </div>
          <progress
            aria-label="Application progress"
            value={step + 1}
            max="2"
          />
          {step === 0 ? (
            <>
              <h2>Plan your loan</h2>
              <AmountField
                label="Loan amount (₹)"
                min={10000}
                max={500000}
                value={data.amount}
                onChange={change("amount")}
              />
              <AmountField
                label="Tenure (months)"
                min={6}
                max={36}
                value={data.tenure}
                onChange={change("tenure")}
              />
            </>
          ) : (
            <>
              <h2>Your financial profile</h2>
              <AmountField
                label="Monthly income (₹)"
                min={1}
                max={Math.max(1000000, Number(data.income) || 0)}
                value={data.income}
                onChange={change("income")}
              />
              <label>
                PAN
                <input
                  className="mono"
                  pattern="[A-Z]{5}[0-9]{4}[A-Z]"
                  required
                  maxLength="10"
                  placeholder="ABCDE1234F"
                  aria-describedby="pan-help"
                  value={data.pan}
                  onChange={(e) =>
                    change("pan")(
                      e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""),
                    )
                  }
                />
              </label>
              <small id="pan-help">
                {validPan
                  ? "PAN format verified"
                  : "Enter five letters, four digits and one letter."}
              </small>
            </>
          )}
          <button className="primary">
            {step ? "Submit application" : "Continue"} →
          </button>
          {step > 0 && (
            <button type="button" onClick={() => setStep(0)}>
              Back
            </button>
          )}
        </form>
        <aside className="glass summary tilt">
          <div className="eyebrow">REPAYMENT PREVIEW</div>
          <p>Estimated monthly EMI</p>
          <strong>{currency(emi)}</strong>
          <dl>
            <dt>Principal</dt>
            <dd>{currency(data.amount)}</dd>
            <dt>Illustrative annual rate</dt>
            <dd>12%</dd>
            <dt>Estimated interest</dt>
            <dd>{currency(total && total - data.amount)}</dd>
            <dt>Total payable</dt>
            <dd>{currency(total)}</dd>
          </dl>
        </aside>
      </div>
    </section>
  );
}
