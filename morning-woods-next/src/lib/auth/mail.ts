import nodemailer from "nodemailer";

function smtpConfig() {
  const host = process.env.SMTP_HOST?.trim() || "";
  const port = Number(process.env.SMTP_PORT || 465);
  const user = process.env.SMTP_USER?.trim() || "";
  // Gmail App Passwords are shown with spaces; the spaces are not part of the password.
  const pass = (process.env.SMTP_PASS || "").replace(/\s+/g, "");
  const from = (process.env.SMTP_FROM || "").trim().replace(/^"|"$/g, "") || user;
  return { host, port, user, pass, from };
}

/**
 * Send the 6-digit password reset code to the fixed admin email.
 * In local development, when SMTP_PASS is empty, the code is printed to the server log instead.
 */
export async function sendResetCodeEmail(to: string, code: string): Promise<boolean> {
  const { host, port, user, pass, from } = smtpConfig();

  if (!host || !user || !pass) {
    if (process.env.NODE_ENV !== "production") {
      console.info("[dev] Password reset code for " + to + ": " + code);
      return true;
    }
    return false;
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass }
  });

  await transporter.sendMail({
    from,
    to,
    subject: "Your Morning Woods password reset code",
    text:
      "Your Morning Woods admin password reset code is " +
      code +
      ". It expires in 10 minutes and can be used only once. If you did not request this, ignore this email.",
    html: [
      "<h2>Morning Woods admin password reset</h2>",
      "<p>Your password reset code is:</p>",
      '<p style="font-size:28px;font-weight:700;letter-spacing:6px;">' + code + "</p>",
      "<p>Enter this 6-digit code on the Forgot Password page to set a new password. The code expires in 10 minutes and can be used only once.</p>",
      "<p>If you did not request this, ignore this email. Your password will stay the same.</p>"
    ].join("\n")
  });

  return true;
}
