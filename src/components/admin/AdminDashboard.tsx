"use client";

import React from "react";
import { Loader2 } from "lucide-react";
import { AdminSessionProvider, useAdmin } from "./session";
import { ToastProvider } from "./ui";
import AdminLogin from "./AdminLogin";
import AdminShell from "./AdminShell";

interface AdminDashboardProps {
  onClose?: () => void;
  isModal?: boolean;
}

/** Nothing in the admin area is shown until the API confirms an admin session. */
function AdminGate({ onClose, isModal }: AdminDashboardProps) {
  const { status } = useAdmin();

  if (status === "loading") {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-[#f3f4f8]" role="status" aria-label="Checking your session">
        <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
      </div>
    );
  }
  if (status === "anonymous") return <AdminLogin onClose={onClose} />;
  return <AdminShell onClose={onClose} isModal={isModal} />;
}

export default function AdminDashboard(props: AdminDashboardProps) {
  return (
    <AdminSessionProvider>
      <ToastProvider>
        <AdminGate {...props} />
      </ToastProvider>
    </AdminSessionProvider>
  );
}
