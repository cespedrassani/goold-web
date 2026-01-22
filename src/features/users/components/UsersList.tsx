"use client";

import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/PageHeader";
import { Pagination } from "@/components/shared/Pagination";
import { Table, DateInput } from "@/components/ui";
import { SearchIcon } from "@/components/icons";
import {
  useUsers,
  useToggleUserStatus,
  useUpdatePermissions,
} from "../services";
import { useDebounce } from "@/hooks";
import type { User, SortOrder } from "@/types";

const AVAILABLE_PERMISSIONS = ["appointments", "logs"];

const permissionLabels: Record<string, string> = {
  appointments: "Agendamentos",
  logs: "Logs",
  users: "Usuários",
  rooms: "Salas",
};

export function UsersList() {
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState<string>("createdAt");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const debouncedSearch = useDebounce(search, 300);

  const { data, isLoading } = useUsers({
    page: currentPage,
    limit: 8,
    search: debouncedSearch || undefined,
    role: "client",
    createdAt: dateFilter || undefined,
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

  const toggleStatus = useToggleUserStatus();
  const updatePermissions = useUpdatePermissions();

  const users = data?.data || [];
  const totalPages = data?.pagination?.totalPages || 1;

  const handleTogglePermission = (user: User, permission: string) => {
    const currentPermissions = user.permissions || [];
    const newPermissions = currentPermissions.includes(permission)
      ? currentPermissions.filter((p) => p !== permission)
      : [...currentPermissions, permission];

    updatePermissions.mutate(
      { id: user.id, permissions: newPermissions },
      {
        onSuccess: () => {
          toast.success("Permissões atualizadas com sucesso!");
        },
        onError: (error) => {
          const message =
            error instanceof Error
              ? error.message
              : "Erro ao atualizar permissões. Tente novamente.";
          toast.error(message);
        },
      },
    );
  };

  const handleToggleStatus = (user: User) => {
    toggleStatus.mutate(
      { id: user.id, active: !user.active },
      {
        onSuccess: () => {
          toast.success(
            user.active
              ? "Usuário desativado com sucesso!"
              : "Usuário ativado com sucesso!",
          );
        },
        onError: (error) => {
          const message =
            error instanceof Error
              ? error.message
              : "Erro ao atualizar status. Tente novamente.";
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

  const formatAddress = (user: User) => {
    const parts = [
      user.street,
      user.number ? `nº${user.number}` : null,
      user.neighborhood,
      user.city,
      user.state,
    ].filter(Boolean);
    return parts.length > 0 ? parts.join(", ") + " - " + user.state : "-";
  };

  const columns = [
    {
      key: "createdAt",
      header: "Data de cadastro",
      sortable: true,
      render: (user: User) => (
        <span className="text-sm font-normal">
          {formatDateTime(user.createdAt)}
        </span>
      ),
    },
    {
      key: "name",
      header: "Nome",
      render: (user: User) => (
        <div>
          <p className="font-medium text-sm">{user.name}</p>
          <p className="text-xs font-normal">Cliente</p>
        </div>
      ),
    },
    {
      key: "address",
      header: "Endereço",
      render: (user: User) => (
        <span className="text-sm max-w-xs">{formatAddress(user)}</span>
      ),
    },
    {
      key: "permissions",
      header: "Permissões",
      render: (user: User) => {
        const userPermissions = user.permissions || [];
        return (
          <div className="flex items-center gap-2 flex-wrap">
            {AVAILABLE_PERMISSIONS.map((permission) => {
              const isActive = userPermissions.includes(permission);
              return (
                <button
                  key={permission}
                  onClick={() => handleTogglePermission(user, permission)}
                  disabled={updatePermissions.isPending}
                  className={`inline-flex cursor-pointer items-center px-3 py-1.5 rounded-full text-sm transition-all disabled:opacity-50 ${
                    isActive
                      ? "bg-black text-white"
                      : "bg-white text-gray-400 border border-gray-300"
                  }`}
                >
                  {permissionLabels[permission] || permission}
                </button>
              );
            })}
          </div>
        );
      },
    },
    {
      key: "status",
      header: "Status",
      render: (user: User) => (
        <button
          onClick={() => handleToggleStatus(user)}
          disabled={toggleStatus.isPending}
          className={`relative cursor-pointer inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-50 ${
            user.active ? "bg-primary" : "bg-gray-300"
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              user.active ? "translate-x-6" : "translate-x-1"
            }`}
          />
        </button>
      ),
    },
  ];

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <PageHeader
        title="Clientes"
        description="Gerencie todos os clientes da plataforma"
      />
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
                  placeholder="Filtre por nome ou e-mail"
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
              data={users}
              keyExtractor={(user) => user.id}
              isLoading={isLoading}
              emptyMessage="Nenhum cliente encontrado"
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
    </div>
  );
}
