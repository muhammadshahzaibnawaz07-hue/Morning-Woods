"use client";

import { useState } from "react";

export default function LoginForm({ nextPath }: { nextPath: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        setError(payload?.error || "Sign in failed. Try again.");
        setBusy(false);
        return;
      }
      window.location.href = nextPath;
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
      setBusy(false);
    }
  }

  return (
    <main className="mw-login">
      <div className="mw-login__card">
        <img className="mw-login__logo" src="/logo.svg" alt="Morning Woods Furnishers" />
        <p className="mw-login__eyebrow">Owner area</p>
        <h1>Sign in</h1>
        <form className="mw-login__form" onSubmit={onSubmit}>
          <label className="mw-login__field">
            Email
            <input
              type="email"
              name="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          <label className="mw-login__field">
            Password
            <span className="mw-login__password">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
              <button
                type="button"
                className="mw-login__toggle"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </span>
          </label>
          <div className="mw-login__row">
            <a className="mw-login__link" href="/login/forgot-password">
              Forgot password?
            </a>
          </div>
          {error && (
            <p className="mw-login__error" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="mw-login__submit" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
        <a className="mw-login__back" href="/">
          ← Back to website
        </a>
      </div>
    </main>
  );
}
