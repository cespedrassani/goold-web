"use client";

import { LogsList } from "@/features/logs";
import { PermissionGuard } from "@/components/shared/PermissionGuard";

export default function ClientLogsPage() {
  return (
    <PermissionGuard permission="logs">
      <LogsList role="client" />
    </PermissionGuard>
  );
}
