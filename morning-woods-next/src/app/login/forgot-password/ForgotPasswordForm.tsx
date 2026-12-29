"use client";

import { useEffect, useState } from "react";

type Step = "request" | "code" | "password" | "done";

export default function ForgotPasswordForm({ resetEmail }: { resetEmail: string }) {
  const [step, setStep] = useState<Step>("request");
  const [code, setCode] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  useEffect(() => {
    if (step !== "done") return;
    const timer = window.setTimeout(() => {
      window.location.href = "/login";
    }, 2500);
    return () => window.clearTimeout(timer);
  }, [step]);

  async function sendCode() {
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/auth/forgot-password", { method: "POST" });
      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        const wait = Number(payload?.retryAfter) || 0;
        if (wait > 0) setCooldown(wait);
        setError(payload?.error || "The code could not be sent. Try again.");
        return;
      }
      setNotice("A 6-digit code was sent to " + resetEmail + ". Check your inbox and spam folder.");
      setCooldown(Number(payload?.cooldown) || 60);
      setCode("");
      setStep("code");
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function onVerifyCode(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (!/^\d{6}$/.test(code)) {
      setError("Enter the 6-digit code from the email.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/auth/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code })
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        setError(payload?.error || "The code is not correct or has expired.");
        return;
      }
      setResetToken(typeof payload?.resetToken === "string" ? payload.resetToken : "");
      setPassword("");
      setConfirm("");
      setStep("password");
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function onReset(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("The two passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resetToken, password, confirmPassword: confirm })
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        setError(payload?.error || "The password could not be updated. Try again.");
        return;
      }
      setStep("done");
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mw-login">
      <div className="mw-login__card">
        <img className="mw-login__logo" src="/logo.svg" alt="Morning Woods Furnishers" />
        <p className="mw-login__eyebrow">Owner area</p>

        {step === "request" && (
          <>
            <h1>Forgot password</h1>
            <form
              className="mw-login__form"
              onSubmit={(event) => {
                event.preventDefault();
                void sendCode();
              }}
            >
              {error && (
                <p className="mw-login__error" role="alert">
                  {error}
                </p>
              )}
              <button type="submit" className="mw-login__submit" disabled={busy || cooldown > 0}>
                {busy
                  ? "Sending code…"
                  : cooldown > 0
                    ? `Resend code in ${cooldown}s`
                    : "Send reset code"}
              </button>
            </form>
            <a className="mw-login__back" href="/login">
              ← Back to sign in
            </a>
          </>
        )}

        {step === "code" && (
          <>
            <h1>Enter reset code</h1>
            <p className="mw-login__note">
              Type the 6-digit code from the email sent to {resetEmail}.
            </p>
            {notice && (
              <p className="mw-login__success" role="status">
                {notice}
              </p>
            )}
            <form className="mw-login__form" onSubmit={onVerifyCode}>
              <label className="mw-login__field">
                6-digit code
                <input
                  className="mw-login__code"
                  type="text"
                  name="code"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  autoComplete="one-time-code"
                  required
                  value={code}
                  onChange={(event) =>
                    setCode(event.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                />
              </label>
              {error && (
                <p className="mw-login__error" role="alert">
                  {error}
                </p>
              )}
              <button type="submit" className="mw-login__submit" disabled={busy}>
                {busy ? "Checking code…" : "Verify code"}
              </button>
            </form>
            <p className="mw-login__resend-row">
              Did not get the code?{" "}
              <button
                type="button"
                className="mw-login__resend"
                onClick={() => void sendCode()}
                disabled={busy || cooldown > 0}
              >
                {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
              </button>
            </p>
            <a className="mw-login__back" href="/login">
              ← Back to sign in
            </a>
          </>
        )}

        {step === "password" && (
          <>
            <h1>Set new password</h1>
            <p className="mw-login__note">
              Choose a new password for the admin account. Use at least 8 characters.
            </p>
            <form className="mw-login__form" onSubmit={onReset}>
              <label className="mw-login__field">
                New password
                <input
                  type="password"
                  name="new-password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </label>
              <label className="mw-login__field">
                Confirm new password
                <input
                  type="password"
                  name="confirm-password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                  value={confirm}
                  onChange={(event) => setConfirm(event.target.value)}
                />
              </label>
              {error && (
                <p className="mw-login__error" role="alert">
                  {error}
                </p>
              )}
              <button type="submit" className="mw-login__submit" disabled={busy}>
                {busy ? "Updating password…" : "Update password"}
              </button>
            </form>
            <a className="mw-login__back" href="/login">
              ← Back to sign in
            </a>
          </>
        )}

        {step === "done" && (
          <>
            <h1>Password updated</h1>
            <p className="mw-login__note">
              Your password has been changed. You will go to the sign-in page now. Sign in with
              your new password.
            </p>
            <a className="mw-login__submit mw-login__submit--link" href="/login">
              Go to sign in
            </a>
          </>
        )}
      </div>
    </main>
  );
}
