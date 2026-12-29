import type { Metadata } from "next";
import { getResetEmail } from "@/lib/auth/admin";
import "@/styles/login.css";
import ForgotPasswordForm from "./ForgotPasswordForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "Forgot Password | Morning Woods Furnishers" },
  robots: { index: false, follow: false }
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm resetEmail={getResetEmail()} />;
}
