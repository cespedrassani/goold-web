import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import type {
  ApiResponse,
  PaginatedResponse,
  Room,
  ListParams,
} from "@/types";
import { appointmentKeys } from "@/features/appointments/services";

export interface CreateRoomData {
  name: string;
  description?: string;
  capacity?: number;
  resources?: string[];
  colorHex?: string;
  startTime: string;
  endTime: string;
  appointmentBlockDuration: number;
}

export interface UpdateRoomData {
  name?: string;
  description?: string;
  capacity?: number;
  resources?: string[];
  colorHex?: string;
  startTime?: string;
  endTime?: string;
  appointmentBlockDuration?: number;
}

export interface RoomsListParams extends ListParams {
  active?: boolean;
  minCapacity?: number;
  maxCapacity?: number;
}

export interface ToggleRoomStatusData {
  active: boolean;
}

export interface RoomAvailabilityParams {
  date: string;
  duration: number;
  interval?: number;
  appointmentId?: string;
}

export interface TimeSlot {
  startTime: string;
  endTime: string;
  available: boolean;
}

export interface RoomAvailabilityResponse {
  room: Room;
  date: string;
  duration: number;
  slots: TimeSlot[];
}

export interface ValidateAppointmentData {
  roomId: string;
  startDateTime: string;
  duration: number;
  appointmentId?: string;
}

export const roomKeys = {
  all: ["rooms"] as const,
  lists: () => [...roomKeys.all, "list"] as const,
  list: (params: RoomsListParams) => [...roomKeys.lists(), params] as const,
  details: () => [...roomKeys.all, "detail"] as const,
  detail: (id: string) => [...roomKeys.details(), id] as const,
  availability: (roomId: string, params: RoomAvailabilityParams) =>
    [...roomKeys.all, "availability", roomId, params] as const,
};

const roomsAdminApi = {
  getAll: async (
    params: RoomsListParams = {}
  ): Promise<ApiResponse<PaginatedResponse<Room>>> => {
    const { data } = await api.get("/rooms", { params });
    return data;
  },

  create: async (roomData: CreateRoomData): Promise<ApiResponse<Room>> => {
    const { data } = await api.post("/rooms", roomData);
    return data;
  },

  update: async (
    id: string,
    roomData: UpdateRoomData
  ): Promise<ApiResponse<Room>> => {
    const { data } = await api.put(`/rooms/${id}`, roomData);
    return data;
  },

  toggleStatus: async (id: string, statusData: ToggleRoomStatusData): Promise<ApiResponse<Room>> => {
    const { data } = await api.patch(`/rooms/${id}/status`, statusData);
    return data;
  },

  delete: async (id: string): Promise<ApiResponse<null>> => {
    const { data } = await api.delete(`/rooms/${id}`);
    return data;
  },
};

const roomsPublicApi = {
  getActiveRooms: async (): Promise<ApiResponse<Room[]>> => {
    const { data } = await api.get("/rooms");
    return data;
  },

  getAvailability: async (
    roomId: string,
    params: RoomAvailabilityParams
  ): Promise<ApiResponse<RoomAvailabilityResponse>> => {
    const { data } = await api.get(`/rooms/${roomId}/availability`, { params });
    return data;
  },

  validateAppointment: async (
    appointmentData: ValidateAppointmentData
  ): Promise<ApiResponse<{ isAvailable: boolean; message: string }>> => {
    const { data } = await api.post("/rooms/validate", appointmentData);
    return data;
  },
};

export function useRooms(params: RoomsListParams = {}) {
  return useQuery({
    queryKey: roomKeys.list(params),
    queryFn: () => roomsAdminApi.getAll(params),
    select: (data) => data.data,
  });
}

export function useCreateRoom() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: roomsAdminApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: roomKeys.lists() });
      queryClient.invalidateQueries({ queryKey: roomKeys.all });
      queryClient.invalidateQueries({ queryKey: appointmentKeys.lists() });
    },
  });
}

export function useUpdateRoom() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateRoomData }) =>
      roomsAdminApi.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: roomKeys.lists() });
      queryClient.invalidateQueries({ queryKey: roomKeys.all });
      queryClient.invalidateQueries({ queryKey: roomKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: appointmentKeys.lists() });
    },
  });
}

export function useToggleRoomStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      roomsAdminApi.toggleStatus(id, { active }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: roomKeys.lists() });
      queryClient.invalidateQueries({ queryKey: roomKeys.detail(variables.id) });
    },
  });
}

export function useDeleteRoom() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: roomsAdminApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: roomKeys.lists() });
      queryClient.invalidateQueries({ queryKey: roomKeys.all });
      queryClient.invalidateQueries({ queryKey: appointmentKeys.lists() });
    },
  });
}

export function useActiveRooms() {
  return useQuery({
    queryKey: [...roomKeys.all, "active"],
    queryFn: roomsPublicApi.getActiveRooms,
    select: (data) => data.data,
  });
}

export function useRoomAvailability(roomId: string, params: RoomAvailabilityParams) {
  return useQuery({
    queryKey: roomKeys.availability(roomId, params),
    queryFn: () => roomsPublicApi.getAvailability(roomId, params),
    enabled: !!roomId && !!params.date,
    select: (data) => data.data,
  });
}

export function useValidateAppointment() {
  return useMutation({
    mutationFn: roomsPublicApi.validateAppointment,
  });
}
