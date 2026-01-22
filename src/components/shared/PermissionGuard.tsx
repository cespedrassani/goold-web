"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMe } from "@/features/auth";
import { getDefaultRoute } from "@/lib/permissions";

interface PermissionGuardProps {
  children: React.ReactNode;
  permission: string;
}

export function PermissionGuard({
  children,
  permission,
}: PermissionGuardProps) {
  const router = useRouter();
  const { data: user, isLoading } = useMe();

  const hasPermission =
    user?.role === "admin" || user?.permissions?.includes(permission);

  useEffect(() => {
    if (!isLoading && user && !hasPermission) {
      router.push(getDefaultRoute(user));
    }
  }, [user, isLoading, hasPermission, router]);

  if (isLoading) {
    return null;
  }

  if (!hasPermission) {
    return null;
  }

  return <>{children}</>;
}
