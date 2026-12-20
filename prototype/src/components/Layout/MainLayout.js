import React, { useEffect, useState } from "react";
import { Brand } from "../Design";
import { API_BASE_URL } from "../../config";
export default function MainLayout({ children, user, onLogout }) {
  const [status, setStatus] = useState("Checking connection");
  useEffect(() => {
    const controller = new AbortController();
    async function check() {
      try {
        const response = await fetch(API_BASE_URL + "/health", {
          signal: controller.signal,
        });
        const data = await response.json();
        setStatus(response.ok && data.status === "ok" ? "Online" : "Offline");
      } catch {
        if (!controller.signal.aborted) setStatus("Offline");
      }
    }
    check();
    const timer = setInterval(check, 30000);
    return () => {
      clearInterval(timer);
      controller.abort();
    };
  }, []);
  return (
    <>
      <header>
        <Brand />
        <nav aria-label="Account">
          <small className="status" data-online={status === "Online"}>
            {status}
          </small>
          <span className="avatar" title={user?.email}>
            {user?.name?.[0]}
          </span>
          <button onClick={onLogout}>Sign out</button>
        </nav>
      </header>
      <main className="workspace">{children}</main>
    </>
  );
}
