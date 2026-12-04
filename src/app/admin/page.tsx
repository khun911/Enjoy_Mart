import React from "react";
import AdminDashboard from "@/components/admin/AdminDashboard";

export const metadata = {
  title: "Admin | Enjoy-Mart",
  description: "Enjoy-Mart store administration",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminDashboard />;
}
