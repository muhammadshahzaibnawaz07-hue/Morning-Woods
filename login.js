"use strict";

(function () {
  const screens = Array.from(document.querySelectorAll("[data-screen]"));
  const loginForm = document.getElementById("login-form");
  const forgotForm = document.getElementById("forgot-form");
  const otpForm = document.getElementById("otp-form");
  const resetForm = document.getElementById("reset-form");
  const otpInputs = Array.from(document.querySelectorAll(".otp-fields input"));
  const loginEmail = document.getElementById("login-email");
  const forgotEmail = document.getElementById("forgot-email");
  const newPassword = document.getElementById("new-password");
  const confirmPassword = document.getElementById("confirm-password");
  const resendButton = document.getElementById("resend-code");
  const year = document.getElementById("current-year");
  let challengeId = "";
  let resetToken = "";
  let emailForRecovery = "";
  let expiresAt = 0;
  let resendAt = 0;
  let timerId = 0;

  year.textContent = String(new Date().getFullYear());

  function showScreen(name) {
    screens.forEach(function (screen) {
      screen.hidden = screen.dataset.screen !== name;
    });
    const heading = document.querySelector('[data-screen="' + name + '"] h2');
    if (heading) heading.focus({ preventScroll: true });
  }

  function setMessage(name, text, success) {
    const message = document.querySelector('[data-message="' + name + '"]');
    if (!message) return;
    message.textContent = text || "";
    message.classList.toggle("is-success", !!success && !!text);
  }

  async function postJson(url, payload) {
    let response;
    try {
      response = await fetch(url, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
    } catch (error) {
      throw new Error("The service could not be reached. Please try again.");
    }

    let data;
    try {
      data = await response.json();
    } catch (error) {
      throw new Error("The service returned an unexpected response. Please try again.");
    }
    if (!response.ok) throw new Error(data.error || "The request could not be completed.");
    return data;
  }

  async function getJson(url) {
    const response = await fetch(url, { credentials: "same-origin", cache: "no-store" });
    if (!response.ok) throw new Error("Not authenticated.");
    return response.json();
  }

  async function withLoading(button, action) {
    button.disabled = true;
    button.classList.add("is-loading");
    try {
      await action();
    } finally {
      button.disabled = false;
      button.classList.remove("is-loading");
    }
  }

  function clearOtp() {
    otpInputs.forEach(function (input) {
      input.value = "";
    });
  }

  function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainder = seconds % 60;
    return String(minutes).padStart(2, "0") + ":" + String(remainder).padStart(2, "0");
  }

  function startRecoveryTimer() {
    window.clearInterval(timerId);
    expiresAt = Date.now() + 10 * 60 * 1000;
    resendAt = Date.now() + 30 * 1000;
    resendButton.disabled = true;
    timerId = window.setInterval(function () {
      const remaining = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
      const resendRemaining = Math.max(0, Math.ceil((resendAt - Date.now()) / 1000));
      document.getElementById("otp-countdown").textContent = formatTime(remaining);
      document.getElementById("resend-countdown").textContent = resendRemaining
        ? "Resend in " + resendRemaining + "s"
        : "";
      resendButton.disabled = resendRemaining > 0;
      if (remaining === 0) {
        window.clearInterval(timerId);
        setMessage("otp", "This code has expired. Request a new verification code.", false);
      }
    }, 1000);
  }

  function resetToLogin() {
    window.clearInterval(timerId);
    challengeId = "";
    resetToken = "";
    emailForRecovery = "";
    clearOtp();
    [loginForm, forgotForm, otpForm, resetForm].forEach(function (form) {
      form.reset();
    });
    document.querySelectorAll(".form-message").forEach(function (message) {
      message.textContent = "";
      message.classList.remove("is-success");
    });
    updatePasswordStrength();
    showScreen("login");
  }

  document.querySelectorAll("[data-screen-link]").forEach(function (button) {
    button.addEventListener("click", function () {
      const destination = button.dataset.screenLink;
      if (destination === "login") resetToLogin();
      else {
        setMessage("forgot", "", false);
        showScreen(destination);
        if (destination === "forgot" && loginEmail.value.trim()) {
          forgotEmail.value = loginEmail.value.trim();
        }
      }
    });
  });

  document.querySelectorAll("[data-password-toggle]").forEach(function (button) {
    button.addEventListener("click", function () {
      const input = document.getElementById(button.dataset.passwordToggle);
      const visible = input.type === "password";
      input.type = visible ? "text" : "password";
      button.setAttribute("aria-label", visible ? "Hide password" : "Show password");
      button.setAttribute("aria-pressed", String(visible));
    });
  });

  loginForm.addEventListener("submit", function (event) {
    event.preventDefault();
    setMessage("login", "", false);
    if (!loginForm.reportValidity()) return;

    const button = loginForm.querySelector('button[type="submit"]');
    withLoading(button, async function () {
      try {
        await postJson("/api/auth/login", {
          email: loginEmail.value.trim(),
          password: document.getElementById("login-password").value
        });
        window.location.assign("/admin/dashboard");
      } catch (error) {
        setMessage("login", error.message, false);
      }
    });
  });

  forgotForm.addEventListener("submit", function (event) {
    event.preventDefault();
    setMessage("forgot", "", false);
    if (!forgotForm.reportValidity()) return;

    const button = forgotForm.querySelector('button[type="submit"]');
    withLoading(button, async function () {
      try {
        emailForRecovery = forgotEmail.value.trim();
        const result = await postJson("/api/auth/forgot-password", { email: emailForRecovery });
        challengeId = result.challengeId;
        clearOtp();
        setMessage("otp", "", false);
        showScreen("otp");
        startRecoveryTimer();
        otpInputs[0].focus();
      } catch (error) {
        setMessage("forgot", error.message, false);
      }
    });
  });

  otpInputs.forEach(function (input, index) {
    input.addEventListener("input", function () {
      const digits = input.value.replace(/\D/g, "").slice(0, otpInputs.length - index);
      if (digits.length > 1) {
        digits.split("").forEach(function (digit, digitIndex) {
          otpInputs[index + digitIndex].value = digit;
        });
        const nextIndex = Math.min(index + digits.length, otpInputs.length - 1);
        otpInputs[nextIndex].focus();
        return;
      }
      input.value = digits;
      if (input.value && otpInputs[index + 1]) otpInputs[index + 1].focus();
    });
    input.addEventListener("keydown", function (event) {
      if (event.key === "Backspace" && !input.value && otpInputs[index - 1]) {
        otpInputs[index - 1].focus();
      } else if (event.key === "ArrowLeft" && otpInputs[index - 1]) {
        otpInputs[index - 1].focus();
      } else if (event.key === "ArrowRight" && otpInputs[index + 1]) {
        otpInputs[index + 1].focus();
      }
    });
    input.addEventListener("paste", function (event) {
      const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
      if (!pasted) return;
      event.preventDefault();
      pasted.split("").forEach(function (digit, digitIndex) {
        otpInputs[digitIndex].value = digit;
      });
      otpInputs[Math.min(pasted.length, otpInputs.length) - 1].focus();
    });
  });

  otpForm.addEventListener("submit", function (event) {
    event.preventDefault();
    setMessage("otp", "", false);
    const code = otpInputs.map(function (input) { return input.value; }).join("");
    if (code.length !== 6) {
      setMessage("otp", "Enter all six digits of the verification code.", false);
      return;
    }
    const button = otpForm.querySelector('button[type="submit"]');
    withLoading(button, async function () {
      try {
        const result = await postJson("/api/auth/verify-otp", {
          challengeId: challengeId,
          code: code
        });
        resetToken = result.resetToken;
        window.clearInterval(timerId);
        setMessage("reset", "", false);
        showScreen("reset");
        newPassword.focus();
      } catch (error) {
        setMessage("otp", error.message, false);
      }
    });
  });

  resendButton.addEventListener("click", function () {
    if (resendButton.disabled || !emailForRecovery) return;
    setMessage("otp", "", false);
    withLoading(resendButton, async function () {
      try {
        const result = await postJson("/api/auth/forgot-password", { email: emailForRecovery });
        challengeId = result.challengeId;
        clearOtp();
        startRecoveryTimer();
        otpInputs[0].focus();
        setMessage("otp", result.message, true);
      } catch (error) {
        setMessage("otp", error.message, false);
      }
    });
  });

  function updatePasswordStrength() {
    const value = newPassword.value;
    let score = 0;
    if (value.length >= 12) score += 1;
    if (value.length >= 16) score += 1;
    if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score += 1;
    if (/\d/.test(value) || /[^A-Za-z0-9]/.test(value)) score += 1;

    const bar = document.getElementById("strength-meter-bar");
    const copy = document.getElementById("strength-copy");
    const strengths = [
      { width: "0%", color: "#a33c32", text: "Use a long, unique passphrase." },
      { width: "25%", color: "#a33c32", text: "Too short or easy to guess." },
      { width: "50%", color: "#bd7a22", text: "Add more length and variety." },
      { width: "75%", color: "#8d9b48", text: "A good start; make it unique." },
      { width: "100%", color: "#42714f", text: "Strong password." }
    ];
    const strength = strengths[score];
    bar.style.width = strength.width;
    bar.style.backgroundColor = strength.color;
    copy.textContent = strength.text;
  }

  newPassword.addEventListener("input", updatePasswordStrength);

  resetForm.addEventListener("submit", function (event) {
    event.preventDefault();
    setMessage("reset", "", false);
    if (!resetForm.reportValidity()) return;
    if (newPassword.value !== confirmPassword.value) {
      setMessage("reset", "The passwords do not match.", false);
      confirmPassword.focus();
      return;
    }

    const button = resetForm.querySelector('button[type="submit"]');
    withLoading(button, async function () {
      try {
        await postJson("/api/auth/reset-password", {
          resetToken: resetToken,
          password: newPassword.value,
          confirmPassword: confirmPassword.value
        });
        resetToken = "";
        resetForm.reset();
        updatePasswordStrength();
        showScreen("success");
      } catch (error) {
        setMessage("reset", error.message, false);
      }
    });
  });

  getJson("/api/auth/session").then(function () {
    window.location.replace("/admin/dashboard");
  }).catch(function () {});
}());
