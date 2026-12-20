import React, { useEffect, useRef, useState } from "react";
import MainLayout from "./components/Layout/MainLayout";
import AuthScreen from "./components/Auth/AuthScreen";
import LoanWizard from "./components/Loan/LoanWizard";
import ProcessingView from "./components/Dashboard/ProcessingView";
import DecisionScreen from "./components/Dashboard/DecisionScreen";
import { CardArt, Counter, currency, rejection } from "./components/Design";
import { BACKEND_URL, API_BASE_URL } from "./config";

function screen(state) {
  if (rejection(state) || state?.sanction_generated) return "decision";
  return state?.conversation_history?.length || state?.eligibility_run
    ? "processing"
    : "dashboard";
}
function savedUser() {
  try {
    return JSON.parse(localStorage.getItem("rovexa_user"));
  } catch {
    return null;
  }
}
export default function App() {
  const [user, setUser] = useState(savedUser);
  const [state, setState] = useState(null);
  const [view, setView] = useState(() => (savedUser() ? "restore" : "auth"));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reply, setReply] = useState("");
  const session = useRef(null);
  useEffect(() => {
    if (view !== "restore") return;
    const controller = new AbortController();
    async function restore() {
      try {
        const res = await fetch(
          API_BASE_URL + "/state/" + encodeURIComponent(user.email),
          { signal: controller.signal },
        );
        if (!res.ok) throw new Error();
        const data = await res.json();
        session.current = data.state?.session_id || crypto.randomUUID();
        setState(data.state || null);
        setView(screen(data.state));
      } catch {
        if (!controller.signal.aborted) {
          setError("Could not restore your workspace. Sign in again to retry.");
          setView("auth");
        }
      }
    }
    restore();
    return () => controller.abort();
  }, [view, user]);
  useEffect(() => {
    if (view !== "processing" || !busy) return;
    const controller = new AbortController();
    const timer = setInterval(async () => {
      try {
        const res = await fetch(API_BASE_URL + "/session/" + session.current, {
          signal: controller.signal,
        });
        if (res.ok) {
          const snapshot = await res.json();
          if (snapshot.session_id && !controller.signal.aborted)
            setState(snapshot);
        }
      } catch {
        /* The chat response supplies the final snapshot. */
      }
    }, 2000);
    return () => {
      clearInterval(timer);
      controller.abort();
    };
  }, [view, busy]);
  function login(data) {
    const restored = data.restored_state;
    session.current = restored?.session_id || crypto.randomUUID();
    localStorage.setItem("rovexa_user", JSON.stringify(data.user));
    setUser(data.user);
    setState(restored);
    setView(screen(restored));
    setError("");
  }
  function logout() {
    session.current = null;
    localStorage.removeItem("rovexa_user");
    setUser(null);
    setState(null);
    setView("auth");
    setError("");
    setReply("");
    setBusy(false);
  }
  async function send(message) {
    const id = session.current;
    setBusy(true);
    setError("");
    setReply("");
    try {
      const res = await fetch(BACKEND_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: id, email: user.email, message }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      if (id !== session.current) return false;
      if (data.ui_action === "RESET_UI") {
        setState(null);
        setView("dashboard");
        return true;
      }
      if (data.data?.state) {
        const next = {
          ...data.data.state,
          rejection_reason:
            data.data.reason || data.data.state.rejection_reason,
        };
        setState(next);
        setView(screen(next) === "decision" ? "decision" : "processing");
      } else setReply(data.reply);
      return true;
    } catch {
      if (id === session.current)
        setError("The request could not be completed. Please try again.");
      return false;
    } finally {
      if (id === session.current) setBusy(false);
    }
  }
  const history = state?.conversation_history || [];
  if (view === "auth")
    return (
      <>
        {error && <p role="alert">{error}</p>}
        <AuthScreen onLogin={login} />
      </>
    );
  return (
    <MainLayout user={user} onLogout={logout}>
      {error && <p role="alert">{error}</p>}
      {reply && <p role="status">{reply}</p>}
      {view === "restore" && <p role="status">Opening your workspace…</p>}
      {view === "dashboard" && (
        <section className="glass dash reveal">
          <div>
            <div className="eyebrow">CREDIT WORKSPACE</div>
            <h1>
              Welcome back,
              <br />
              <em>{user?.name?.split(" ")[0]}.</em>
            </h1>
            <p>Explore your loan options and preview your monthly repayment.</p>
            <button className="primary" onClick={() => setView("wizard")}>
              Apply for Instant Loan →
            </button>
            <div className="metrics">
              <div>
                <small>Loan limit</small>
                <Counter value={500000} format={currency} />
              </div>
              <div>
                <small>Maximum tenure</small>
                <Counter value={36} format={(n) => n + " months"} />
              </div>
            </div>
          </div>
          <CardArt readiness />
        </section>
      )}
      {view === "wizard" && (
        <LoanWizard
          onComplete={async (d) => {
            setView("processing");
            const ok = await send(
              `Start Application. My name is ${user.name}. My PAN is ${d.pan}. My monthly income is ${d.income}. I want a loan of ${d.amount} for ${d.tenure} months.`,
            );
            if (!ok && session.current) setView("wizard");
          }}
        />
      )}
      {view === "processing" && (
        <ProcessingView
          history={history}
          state={state}
          onSendMessage={send}
          busy={busy}
        />
      )}
      {view === "decision" && (
        <DecisionScreen
          history={history}
          sessionState={state}
          onSendMessage={send}
          busy={busy}
          onRestart={() => send("Restart Application")}
        />
      )}
    </MainLayout>
  );
}
