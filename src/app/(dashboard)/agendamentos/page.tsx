"use client";

import { AppointmentsList } from "@/features/appointments";
import { PermissionGuard } from "@/components/shared/PermissionGuard";

export default function ClientAppointmentsPage() {
  return (
    <PermissionGuard permission="appointments">
      <AppointmentsList role="client" />
    </PermissionGuard>
  );
}
