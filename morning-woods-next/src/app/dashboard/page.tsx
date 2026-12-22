import type { Metadata } from "next";
import "@/styles/admin-dashboard.css";
import "@/styles/reviews-admin.css";
import DashboardShell from "@/components/dashboard/DashboardShell";

export const metadata: Metadata = {
  title: { absolute: "Admin Dashboard | Morning Woods Furnishers" },
  robots: { index: false, follow: false }
};

export default function DashboardPage() {
  return <DashboardShell />;
}
