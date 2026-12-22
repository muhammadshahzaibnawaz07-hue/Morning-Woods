import type { Metadata } from "next";
import "@/styles/login.css";
import LoginForm from "./LoginForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "Owner Sign In | Morning Woods Furnishers" },
  robots: { index: false, follow: false }
};

export default async function LoginPage({
  searchParams
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const raw = typeof params.next === "string" ? params.next : "";
  const nextPath = raw.startsWith("/") && !raw.startsWith("//") ? raw : "/admin/dashboard";
  return <LoginForm nextPath={nextPath} />;
}
