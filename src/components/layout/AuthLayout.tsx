"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMe } from "@/features/auth";
import { Layout } from "./Layout";
import { getDefaultRoute } from "@/lib/permissions";
import type { UserRole } from "@/types";

interface AuthLayoutProps {
  children: React.ReactNode;
  requiredRole: UserRole;
  requiredPermission?: string;
}

export function AuthLayout({
  children,
  requiredRole,
  requiredPermission,
}: AuthLayoutProps) {
  const router = useRouter();
  const { data: user, isLoading, isError } = useMe();

  useEffect(() => {
    if (!isLoading && (isError || !user)) {
      router.push("/login");
      return;
    }

    if (!isLoading && user) {
      if (user.role !== requiredRole) {
        router.push(getDefaultRoute(user));
        return;
      }

      if (
        requiredPermission &&
        user.role === "client" &&
        !user.permissions?.includes(requiredPermission)
      ) {
        router.push(getDefaultRoute(user));
        return;
      }
    }
  }, [user, isLoading, isError, requiredRole, requiredPermission, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!user || user.role !== requiredRole) {
    return null;
  }

  if (
    requiredPermission &&
    user.role === "client" &&
    !user.permissions?.includes(requiredPermission)
  ) {
    return null;
  }

  return (
    <Layout
      role={requiredRole}
      userName={user.name}
      permissions={user.permissions}
    >
      {children}
    </Layout>
  );
}
