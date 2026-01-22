"use client";

import { AuthLayout } from "@/components/layout";

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AuthLayout requiredRole="client">{children}</AuthLayout>;
}
