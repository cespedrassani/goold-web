import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import type { PaginatedResponse, Log, ListParams } from "@/types";

export interface LogsListParams extends ListParams {
  userId?: number;
  action?: string;
  entity?: string;
  date?: string;
}

export const logKeys = {
  all: ["logs"] as const,
  lists: () => [...logKeys.all, "list"] as const,
  list: (params: LogsListParams) => [...logKeys.lists(), params] as const,
};

const logsApi = {
  getAll: async (
    params: LogsListParams = {}
  ): Promise<PaginatedResponse<Log>> => {
    const { data } = await api.get("/logs", { params });
    return data;
  },
};

export function useLogs(params: LogsListParams = {}) {
  return useQuery({
    queryKey: logKeys.list(params),
    queryFn: () => logsApi.getAll(params),
    select: (data) => data,
  });
}
