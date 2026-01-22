"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/PageHeader";
import { Pagination } from "@/components/shared/Pagination";
import { Table, DateInput } from "@/components/ui";
import { SearchIcon, CalendarIcon, UserIcon } from "@/components/icons";
import { useLogs } from "../services";
import { useDebounce } from "@/hooks";
import type { UserRole, Log } from "@/types";

interface LogsListProps {
  role: UserRole;
}

const descriptions: Record<UserRole, string> = {
  admin: "Visualize o histórico de atividades da plataforma",
  client: "Visualize o histórico de atividades da sua conta",
};

const moduleLabels: Record<string, string> = {
  appointment: "Agendamento",
  profile: "Minha Conta",
  client: "Cliente",
  room: "Sala",
  admin: "Admin",
  auth: "Autenticação",
};

const activityTypeLabels: Record<string, string> = {
  user_login: "Login",
  user_logout: "Logout",
  user_register: "Cadastro",
  user_update_profile: "Atualização",
  user_change_password: "Alteração de senha",
  user_deactivate_account: "Desativação de conta",
  admin_toggle_user_status: "Alteração de status",
  admin_change_permissions: "Alteração de permissões",
  admin_change_appointment_status: "Alteração de status",
  admin_update_room: "Atualização",
  admin_create_appointment: "Criação",
  appointment_update: "Atualização",
  appointment_cancel: "Cancelamento",
  room_create: "Criação",
  room_update: "Atualização",
  room_delete: "Exclusão",
};

export function LogsList({ role }: LogsListProps) {
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [dateFilter, setDateFilter] = useState("");
  const debouncedSearch = useDebounce(search, 300);

  const { data, isLoading } = useLogs({
    page: currentPage,
    limit: 8,
    search: debouncedSearch || undefined,
    date: dateFilter || undefined,
  });

  const logs = data?.data || [];
  const totalPages = data?.pagination?.totalPages || 1;

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    const formattedDate = date.toLocaleDateString("pt-BR");
    const formattedTime = date.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
    return `${formattedDate} às ${formattedTime}`;
  };

  const getModuleIcon = (module: string) => {
    const moduleLabel = moduleLabels[module] || module;
    if (moduleLabel === "Agendamento") {
      return <CalendarIcon size={16} className="text-gray-600" />;
    }
    return <UserIcon size={16} className="text-gray-600" />;
  };

  const columns = [
    {
      key: "user",
      header: "Cliente",
      render: (log: Log) => (
        <div>
          <p className="font-normal text-sm">{log.user?.name || "-"}</p>
          <p className="text-muted text-xs">Cliente</p>
        </div>
      ),
    },
    {
      key: "activityType",
      header: "Tipo de atividade",
      render: (log: Log) => (
        <span className="inline-flex items-center px-3 py-1.5 font-medium rounded-full text-[10px] border border-border bg-background">
          {activityTypeLabels[log.activityType] ||
            log.activityType.replace(/_/g, " ")}
        </span>
      ),
    },
    {
      key: "module",
      header: "Módulo",
      render: (log: Log) => (
        <span className="inline-flex items-center gap-2 px-3 py-1.5 font-medium rounded-full text-[10px] border border-border bg-background">
          {getModuleIcon(log.module)}
          {moduleLabels[log.module] || log.module}
        </span>
      ),
    },
    {
      key: "createdAt",
      header: "Data e horário",
      sortable: true,
      render: (log: Log) => (
        <span className="inline-flex items-center gap-2 px-3 py-1.5 font-medium rounded-full text-[10px] border border-border bg-background">
          {formatDateTime(log.createdAt)}
        </span>
      ),
    },
  ];

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <PageHeader title="Logs" description={descriptions[role]} />
      <div className="flex-1 flex flex-col p-4 sm:p-8.5 overflow-hidden min-h-0">
        <div className="flex-1 bg-white rounded-[5px] border border-border flex flex-col p-4 sm:p-6 min-h-0">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 border-b border-border pb-4 sm:pb-6">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
              <div className="relative flex-1 sm:flex-none">
                <SearchIcon
                  size={20}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                />
                <input
                  type="text"
                  placeholder={
                    role === "admin"
                      ? "Filtre por cliente, tipo de atividade ou módulo"
                      : "Filtre por tipo de atividade ou módulo"
                  }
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
              />
            </div>
          </div>

          <div className="flex-1 overflow-auto pt-4 min-h-0">
            <Table
              columns={columns}
              data={logs}
              keyExtractor={(log) => log.id}
              isLoading={isLoading}
              emptyMessage="Nenhum log encontrado"
            />
          </div>
        </div>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </div>
    </div>
  );
}
