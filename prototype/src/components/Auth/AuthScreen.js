import React, { useState } from "react";
import { API_BASE_URL } from "../../config";
import { Brand, CardArt } from "../Design";

export default function AuthScreen({ onLogin }) {
  const [login, setLogin] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [visible, setVisible] = useState(false);
  function switchMode(mode) {
    setLogin(mode);
    setError("");
    setVisible(false);
  }
  async function submit(event) {
    event.preventDefault();
    const payload = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError("");
    try {
      const res = await fetch(
        API_BASE_URL + (login ? "/auth/login" : "/auth/signup"),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = await res.json();
      if (res.ok && data.success) onLogin(data);
      else setError(data.message || "Please check your details and try again.");
    } catch {
      setError("Unable to reach ROVEXA. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="auth">
      <section className="showcase">
        <Brand />
        <div className="intro">
          <div className="eyebrow">
            <i /> INTELLIGENT LENDING
          </div>
          <h1>
            Your next chapter,
            <br />
            <em>financed.</em>
          </h1>
          <p>Personal loans, thoughtfully orchestrated by AI.</p>
        </div>
        <CardArt />
        <div className="signature">
          ROVEXA <span>/</span> PERSONAL CREDIT
        </div>
      </section>
      <section className="entry">
        <div className="entryInner">
          <div className="mode">
            {["Sign in", "Sign up"].map((label, i) => (
              <button
                key={label}
                disabled={busy}
                aria-pressed={login === !i}
                onClick={() => switchMode(!i)}
              >
                {label}
              </button>
            ))}
          </div>
          <form
            className="form reveal"
            key={String(login)}
            onSubmit={submit}
            onInvalid={(event) => setError(event.target.validationMessage)}
            onInput={() => setError("")}
          >
            <div>
              <h2>{login ? "Welcome back" : "Create an account"}</h2>
              <p>
                {login
                  ? "Sign in to your lending workspace."
                  : "Enter your details to start your application."}
              </p>
            </div>
            {!login && (
              <label>
                Full name
                <input
                  name="name"
                  required
                  autoComplete="name"
                  placeholder="Your full name"
                />
              </label>
            )}
            <label>
              Email address
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
              />
            </label>
            <label htmlFor="password">Password</label>
            <div className="password">
              <input
                id="password"
                name="password"
                type={visible ? "text" : "password"}
                required
                autoComplete={login ? "current-password" : "new-password"}
                placeholder="Enter your password"
              />
              <button type="button" onClick={() => setVisible(!visible)}>
                {visible ? "Hide" : "Show"}
              </button>
            </div>
            {error && <p role="alert">{error}</p>}
            <button className="primary" disabled={busy}>
              {busy ? "Connecting…" : login ? "Sign in" : "Create account"}{" "}
              <span>→</span>
            </button>
          </form>
          <p className="entryFoot">ARMEK Financial Services</p>
        </div>
      </section>
    </main>
  );
}
