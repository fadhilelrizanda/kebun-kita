"use client";

import { useActionState } from "react";

import { login, type LoginState } from "./actions";

const initialState: LoginState = {};

const fieldStyle = {
  display: "grid",
  gap: 6,
  fontSize: 14,
  fontWeight: 600,
  color: "var(--muted)",
} as const;

const inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  padding: "10px 12px",
  borderRadius: 8,
  border: "1px solid var(--border)",
  background: "var(--surface)",
  color: "var(--ink)",
  fontSize: 15,
} as const;

export function LoginForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState(login, initialState);

  return (
    <form action={formAction} style={{ display: "grid", gap: 16 }}>
      <input type="hidden" name="next" value={next} />
      <label style={fieldStyle}>
        Username
        <input
          name="username"
          autoComplete="username"
          required
          style={inputStyle}
        />
      </label>
      <label style={fieldStyle}>
        Password
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          style={inputStyle}
        />
      </label>
      {state.error ? (
        <p role="alert" style={{ margin: 0, color: "var(--error)", fontSize: 14 }}>
          {state.error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        style={{
          minHeight: 44,
          border: 0,
          borderRadius: 12,
          background: "var(--leaf)",
          color: "var(--on-leaf)",
          fontSize: 15,
          fontWeight: 700,
          cursor: pending ? "progress" : "pointer",
        }}
      >
        {pending ? "Memeriksa..." : "Masuk"}
      </button>
    </form>
  );
}
