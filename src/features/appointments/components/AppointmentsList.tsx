"use client";

import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/PageHeader";
import { Pagination } from "@/components/shared/Pagination";
import { CreateAppointmentModal } from "./CreateAppointmentModal";
import { RoomSettingsModal } from "./RoomSettingsModal";
import {
  Button,
  Table,
  Badge,
  DateInput,
  ConfirmationModal,
} from "@/components/ui";
import { SearchIcon, XIcon, CheckIcon } from "@/components/icons";
import { useAppointments, useUpdateAppointmentStatus } from "../services";
import { useDebounce } from "@/hooks";
import type {
  UserRole,
  Appointment,
  AppointmentStatus,
  SortOrder,
} from "@/types";
import { useMe } from "@/features/auth";

interface AppointmentsListProps {
  role: UserRole;
}

const descriptions: Record<UserRole, string> = {
  admin: "Gerencie todos os agendamentos da plataforma",
  client: "Acompanhe todos os seus agendamentos de forma simples",
};

const statusLabels: Record<AppointmentStatus, string> = {
  pending: "Em análise",
  confirmed: "Agendado",
  cancelled: "Cancelado",
  completed: "Concluído",
};

const statusVariants: Record<
  AppointmentStatus,
  "outline" | "teal" | "coral" | "info"
> = {
  pending: "outline",
  confirmed: "teal",
  cancelled: "coral",
  completed: "info",
};

export function AppointmentsList({ role }: AppointmentsListProps) {
  const { data: user } = useMe();
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [dateFilter, setDateFilter] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [sortBy, setSortBy] = useState<string>("date");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [confirmAction, setConfirmAction] = useState<{
    type: "confirm" | "cancel" | "completed";
    appointment: Appointment;
  } | null>(null);
  const debouncedSearch = useDebounce(search, 300);

  const { data, isLoading } = useAppointments({
    page: currentPage,
    limit: 8,
    search: debouncedSearch || undefined,
    date: dateFilter || undefined,
    sortBy,
    sortOrder,
  });

  const handleSort = (key: string) => {
    if (sortBy === key) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(key);
      setSortOrder("desc");
    }
    setCurrentPage(1);
  };

  const updateStatus = useUpdateAppointmentStatus();

  const appointments = data?.data || [];
  const totalPages = data?.pagination?.totalPages || 1;

  const handleConfirmAction = () => {
    if (!confirmAction) return;

    const newStatus =
      confirmAction.type === "confirm"
        ? "confirmed"
        : confirmAction.type === "completed"
          ? "completed"
          : "cancelled";
    const successMessage =
      confirmAction.type === "confirm"
        ? "Agendamento confirmado com sucesso!"
        : confirmAction.type === "completed"
          ? "Agendamento concluído com sucesso!"
          : "Agendamento cancelado com sucesso!";

    updateStatus.mutate(
      { id: confirmAction.appointment.id, status: newStatus },
      {
        onSuccess: () => {
          toast.success(successMessage);
          setConfirmAction(null);
        },
        onError: (error) => {
          const message =
            error instanceof Error
              ? error.message
              : "Erro ao atualizar agendamento. Tente novamente.";
          toast.error(message);
        },
      },
    );
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    const formattedDate = date.toLocaleDateString("pt-BR");
    const formattedTime = date.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
    return `${formattedDate} às ${formattedTime}`;
  };

  const getRoomNumber = (roomName: string) => {
    const match = roomName.match(/\d+/);
    return match ? match[0] : roomName;
  };

  const columns = [
    {
      key: "date",
      header: "Data agendamento",
      sortable: true,
      render: (appointment: Appointment) => (
        <span className="text-sm font-normal">
          {formatDateTime(appointment.date + "T" + appointment.time)}
        </span>
      ),
    },
    {
      key: "user",
      header: "Nome",
      render: (appointment: Appointment) => (
        <div>
          <p className="font-medium text-sm">{appointment.user?.name || "-"}</p>
          <p className="text-muted text-xs">Cliente</p>
        </div>
      ),
    },
    {
      key: "room",
      header: "Sala de agendamento",
      render: (appointment: Appointment) => {
        const roomName = appointment.room?.name || "Sala";
        const roomNumber = getRoomNumber(roomName);
        return (
          <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium bg-black text-white">
            Sala <span className="font-bold ml-1">{roomNumber}</span>
          </span>
        );
      },
    },
    {
      key: "status",
      header: "Status",
      render: (appointment: Appointment) => (
        <Badge variant={statusVariants[appointment.status]}>
          {statusLabels[appointment.status]}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "Ação",
      render: (appointment: Appointment) => (
        <div className="flex items-center justify-center gap-2">
          {appointment.status === "pending" && (
            <>
              <button
                onClick={() =>
                  setConfirmAction({ type: "cancel", appointment })
                }
                className="w-8 h-8 flex items-center justify-center rounded-full bg-black text-white hover:bg-gray-800 transition-colors"
                title="Cancelar"
              >
                <XIcon size={16} />
              </button>
              {user?.role === "admin" && (
                <button
                  onClick={() =>
                    setConfirmAction({ type: "confirm", appointment })
                  }
                  className="w-8 h-8 flex items-center justify-center rounded-full bg-black text-white hover:bg-gray-800 transition-colors"
                  title="Confirmar"
                >
                  <CheckIcon size={16} />
                </button>
              )}
            </>
          )}
          {appointment.status === "confirmed" && (
            <>
              <button
                onClick={() =>
                  setConfirmAction({ type: "cancel", appointment })
                }
                className="w-8 h-8 flex items-center justify-center rounded-full bg-black text-white hover:bg-gray-800 transition-colors"
                title="Cancelar"
              >
                <XIcon size={16} />
              </button>
              {user?.role === "admin" && (
                <button
                  onClick={() =>
                    setConfirmAction({ type: "completed", appointment })
                  }
                  className="w-8 h-8 flex items-center justify-center rounded-full border-2 border-black text-black bg-transparent hover:bg-black/5 transition-colors"
                  title="Concluir"
                >
                  <CheckIcon size={16} />
                </button>
              )}
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <PageHeader title="Agendamento" description={descriptions[role]} />
      <div className="flex-1 flex flex-col p-4 sm:p-8.5 overflow-hidden min-h-0">
        <div className="flex-1 bg-white rounded-[5px] border border-border flex flex-col p-4 sm:p-6 min-h-0">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-border pb-4 sm:pb-6">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative">
                <SearchIcon
                  size={20}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                />
                <input
                  type="text"
                  placeholder="Filtre por nome ou sala"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full sm:w-80 lg:w-110.25 h-10 pl-12 pr-4 rounded-[5px] border border-border bg-input-bg text-sm placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
                />
              </div>

              <DateInput
                value={dateFilter}
                onChange={(value) => {
                  setDateFilter(value);
                  setCurrentPage(1);
                }}
                placeholder="Selecione"
                className="w-full sm:w-auto"
              />
            </div>
            {role === "admin" ? (
              <Button
                className="w-full sm:w-auto text-base h-10! whitespace-nowrap font-semibold"
                onClick={() => setIsSettingsModalOpen(true)}
              >
                Ajustes de agendamento
              </Button>
            ) : (
              <Button
                className="w-full sm:w-auto text-base h-10! whitespace-nowrap font-semibold"
                onClick={() => setIsCreateModalOpen(true)}
              >
                Novo Agendamento
              </Button>
            )}
          </div>

          <div className="flex-1 overflow-auto pt-4 min-h-0">
            <Table
              columns={columns}
              data={appointments}
              keyExtractor={(appointment) => appointment.id}
              rowClassName={(appointment) =>
                appointment.status === "cancelled"
                  ? "bg-[#FFF3F3]"
                  : appointment.status === "confirmed"
                    ? "bg-[#F2FFFD]"
                    : "hover:bg-gray-50"
              }
              isLoading={isLoading}
              emptyMessage="Nenhum agendamento encontrado"
              sortBy={sortBy}
              sortOrder={sortOrder}
              onSort={handleSort}
            />
          </div>
        </div>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </div>

      <CreateAppointmentModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />

      <RoomSettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
      />

      <ConfirmationModal
        isOpen={!!confirmAction}
        onClose={() => setConfirmAction(null)}
        onConfirm={handleConfirmAction}
        title={
          confirmAction?.type === "confirm"
            ? "Confirmar agendamento"
            : confirmAction?.type === "completed"
              ? "Concluir agendamento"
              : "Cancelar agendamento"
        }
        message={
          confirmAction?.type === "confirm"
            ? `Deseja confirmar o agendamento?`
            : confirmAction?.type === "completed"
              ? `Deseja marcar o agendamento como concluído?`
              : `Deseja cancelar o agendamento?`
        }
        cancelText="Voltar"
        variant={confirmAction?.type === "cancel" ? "danger" : "default"}
        isLoading={updateStatus.isPending}
      />
    </div>
  );
}
