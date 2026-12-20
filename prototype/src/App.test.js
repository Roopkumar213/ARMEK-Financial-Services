import { fireEvent, render, screen } from "@testing-library/react";
import App from "./App";
test("opens the sign-in workspace", () => {
  render(<App />);
  expect(
    screen.getByRole("heading", { name: "Welcome back" }),
  ).toBeInTheDocument();
  expect(screen.getByLabelText("Email address")).toBeRequired();
});

const originalFetch = global.fetch;
afterEach(() => {
  global.fetch = originalFetch;
  localStorage.clear();
});

function restoreApplication(state, nextState) {
  localStorage.setItem(
    "rovexa_user",
    JSON.stringify({ name: "Taylor", email: "taylor@example.com" }),
  );
  global.fetch = jest.fn(async (url) => {
    let data = { status: "ok" };
    if (url.includes("/state/")) data = { success: true, state };
    if (url.endsWith("/chat")) data = { data: { state: nextState } };
    return { ok: true, json: async () => data };
  });
  render(<App />);
}

test("keeps an incomplete application in processing until the backend issues a sanction", async () => {
  const state = {
    session_id: "test",
    eligibility_run: true,
    conversation_history: [
      { role: "system", content: "Please confirm your tenure." },
    ],
  };
  restoreApplication(state, {
    ...state,
    sanction_generated: true,
    sanction_url: "/generated_letters/offer.pdf",
    profile: { loan_amount: 100000, tenure_months: 12 },
  });
  expect(
    await screen.findByText("Please confirm your tenure."),
  ).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText("Your message"), {
    target: { value: "12 months" },
  });
  fireEvent.click(screen.getByRole("button", { name: /send/i }));
  expect(
    await screen.findByRole("link", { name: /download sanction/i }),
  ).toHaveAttribute(
    "href",
    expect.stringContaining("/generated_letters/offer.pdf"),
  );
});

test("restores a rejection and shows its reason without presenting a sanction", async () => {
  restoreApplication({
    session_id: "test",
    stage: "REJECTED",
    risk: { rejection_reason: "INCOME_THRESHOLD" },
  });
  expect(await screen.findByText("INCOME_THRESHOLD")).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: /download sanction/i })).toBeNull();
});
