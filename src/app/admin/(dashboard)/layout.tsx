"use client";

import { AuthLayout } from "@/components/layout";

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AuthLayout requiredRole="admin">{children}</AuthLayout>;
}
