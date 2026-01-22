import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import type {
  ApiResponse,
  User,
  UserRole,
  ListParams,
  PaginatedResponse,
} from "@/types";

export interface UsersListParams extends ListParams {
  role?: UserRole;
  active?: boolean;
  createdAt?: string;
}

export const userKeys = {
  all: ["users"] as const,
  lists: () => [...userKeys.all, "list"] as const,
  list: (params: UsersListParams) => [...userKeys.lists(), params] as const,
  details: () => [...userKeys.all, "detail"] as const,
  detail: (id: string) => [...userKeys.details(), id] as const,
};

const usersApi = {
  getAll: async (
    params: UsersListParams = {}
  ): Promise<PaginatedResponse<User>> => {
    const { data } = await api.get("/users", { params });
    return data;
  },

  toggleStatus: async (id: string, active: boolean): Promise<ApiResponse<User>> => {
    const { data } = await api.patch(`/users/${id}/status`, {
      active,
    });
    return data;
  },

  updatePermissions: async (
    id: string,
    permissions: string[]
  ): Promise<ApiResponse<User>> => {
    const { data } = await api.put(`/users/${id}/permissions`, { permissions });
    return data;
  },
};

export function useUsers(params: UsersListParams = {}) {
  return useQuery({
    queryKey: userKeys.list(params),
    queryFn: () => usersApi.getAll(params),
    select: (data) => data,
  });
}

export function useToggleUserStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      usersApi.toggleStatus(id, active),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
    },
  });
}

export function useUpdatePermissions() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, permissions }: { id: string; permissions: string[] }) =>
      usersApi.updatePermissions(id, permissions),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
      queryClient.invalidateQueries({ queryKey: userKeys.detail(variables.id) });
    },
  });
}
