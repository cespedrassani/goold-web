import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import type { ApiResponse, User } from "@/types";
import { authKeys } from "@/features/auth/services";

export interface UpdateProfileData {
  firstName?: string;
  lastName?: string;
  zipCode?: string;
  street?: string;
  number?: string;
  complement?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
}

const profileApi = {
  update: async (data: UpdateProfileData): Promise<ApiResponse<User>> => {
    const response = await api.put("/users/profile", data);
    return response.data;
  },
};

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: profileApi.update,
    onSuccess: (response) => {
      queryClient.setQueryData(authKeys.me(), { success: true, data: response.data });
    },
  });
}
