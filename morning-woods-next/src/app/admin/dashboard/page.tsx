import type { Metadata } from "next";
import "@/styles/admin-dashboard.css";
import "@/styles/reviews-admin.css";
import DashboardShell from "@/components/dashboard/DashboardShell";

export const metadata: Metadata = {
  title: { absolute: "Admin Dashboard | Morning Woods Furnishers" },
  robots: { index: false, follow: false }
};

/** Same admin dashboard as /dashboard, served at the prototype URL /admin/dashboard. */
export default function AdminDashboardPage() {
  return <DashboardShell />;
}
