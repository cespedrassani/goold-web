import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import type {
  ApiResponse,
  PaginatedResponse,
  Appointment,
  AppointmentStatus,
  ListParams,
} from "@/types";
import { useMe } from "@/features/auth/services";

export interface CreateAppointmentData {
  userId?: string;
  roomId: string;
  date: string;
  time: string;
}

export interface AppointmentsListParams extends ListParams {
  status?: AppointmentStatus;
  userId?: string;
  roomId?: string;
  date?: string;
}

export const appointmentKeys = {
  all: ["appointments"] as const,
  lists: () => [...appointmentKeys.all, "list"] as const,
  list: (params: AppointmentsListParams) =>
    [...appointmentKeys.lists(), params] as const,
  details: () => [...appointmentKeys.all, "detail"] as const,
  detail: (id: string) => [...appointmentKeys.details(), id] as const,
};

const appointmentsApi = {
  getAll: async (
    params: AppointmentsListParams = {}
  ): Promise<PaginatedResponse<Appointment>> => {
    const { data } = await api.get("/appointments", { params });
    return data;
  },

  create: async (
    appointmentData: CreateAppointmentData
  ): Promise<ApiResponse<Appointment>> => {
    const { data } = await api.post("/appointments", appointmentData);
    return data;
  },

  changeStatus: async (
    id: string,
    status: AppointmentStatus
  ): Promise<ApiResponse<Appointment>> => {
    const { data } = await api.patch(`/appointments/${id}/status`, {
      status,
    });
    return data;
  },
};

export function useAppointments(params: AppointmentsListParams = {}) {
  const { data: user } = useMe();
  const role = user?.role || "client";
  if (role === "client") {
    params = { ...params, userId: user?.id };
  }

  return useQuery({
    queryKey: [...appointmentKeys.list(params), role],
    queryFn: () => appointmentsApi.getAll(params),
    enabled: !!user,
    select: (data) => data,
  });
}

export function useCreateAppointment() {
  const queryClient = useQueryClient();
  const { data: user } = useMe();

  return useMutation({
    mutationFn: (data: CreateAppointmentData) => {
      return appointmentsApi.create({
        date: data.date,
        time: data.time,
        roomId: data.roomId,
        userId: user?.id || "",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        queryKey: appointmentKeys.lists(),
        refetchType: 'all' 
      });
      queryClient.invalidateQueries({ 
        queryKey: appointmentKeys.all,
        refetchType: 'all' 
      });
    },
  });
}

export function useUpdateAppointmentStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: AppointmentStatus }) =>
      appointmentsApi.changeStatus(id, status),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: appointmentKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: appointmentKeys.detail(variables.id),
      });
    },
  });
}
