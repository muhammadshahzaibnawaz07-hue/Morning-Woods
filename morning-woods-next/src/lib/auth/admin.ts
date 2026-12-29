/**
 * Fixed admin email for owner sign-in and the admin account whose password is reset.
 */
export const DEFAULT_ADMIN_EMAIL = "morningwoodsfurniture@gmail.com";

/**
 * Fixed email address that receives the 6-digit password reset (OTP) code.
 * This can be different from the sign-in email. The client never types an email.
 */
export const DEFAULT_RESET_EMAIL = "muhammadshahzaibnawaz5@gmail.com";

export function getAdminEmail(): string {
  return (process.env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL).trim().toLowerCase();
}

export function getResetEmail(): string {
  return (
    process.env.PASSWORD_RESET_EMAIL ||
    process.env.RESET_EMAIL ||
    DEFAULT_RESET_EMAIL
  )
    .trim()
    .toLowerCase();
}
