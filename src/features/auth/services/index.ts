import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api, { setTokens, clearTokens, getAccessToken } from "@/lib/axios";
import type { ApiResponse, User } from "@/types";

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  zipCode: string;
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export const authKeys = {
  all: ["auth"] as const,
  me: () => [...authKeys.all, "me"] as const,
};

const authApi = {
  login: async (
    credentials: LoginCredentials
  ): Promise<ApiResponse<AuthResponse>> => {
    const { data } = await api.post("/auth/login", credentials);
    return data;
  },

  register: async (
    userData: RegisterData
  ): Promise<ApiResponse<User>> => {
    const { data } = await api.post("/auth/register", userData);
    return data;
  },

  logout: async (): Promise<ApiResponse<null>> => {
    const { data } = await api.post("/auth/logout");
    return data;
  },

  getMe: async (): Promise<ApiResponse<User>> => {
    const { data } = await api.get("/users/profile");
    return data;
  },
};

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authApi.login,
    onSuccess: (response) => {
      const { accessToken, refreshToken, user } = response.data;
      setTokens(accessToken, refreshToken);
      queryClient.setQueryData(authKeys.me(), { success: true, data: user });
    },
    onError: (error) => console.log(error)
  });
}

export function useRegister() {
  return useMutation({
    mutationFn: authApi.register,
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => {
      clearTokens();
      queryClient.clear();
    },
    onError: () => {
      clearTokens();
      queryClient.clear();
    },
  });
}

export function useMe() {
  const accessToken = getAccessToken();

  return useQuery({
    queryKey: authKeys.me(),
    queryFn: authApi.getMe,
    enabled: !!accessToken,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    retry: (failureCount, error: any) => {
      if (!error.response) {
        return false;
      }
      if (error.response?.status === 401) {
        return false;
      }
      return failureCount < 1;
    },
    staleTime: 5 * 60 * 1000,
    select: (data) => data.data,
  });
}
