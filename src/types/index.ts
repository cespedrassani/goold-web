export interface ApiResponse<T = unknown> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

export interface ApiError {
  success: false;
  error: {
    message: string;
    statusCode: number;
  };
}

export interface PaginationInfo {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  success: boolean;
  statusCode: number;
  message: string;
  pagination: PaginationInfo;
}

export type SortOrder = 'asc' | 'desc';

export interface ListParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: SortOrder;
}

export type UserRole = 'admin' | 'client';

export interface User {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  firstName?: string | null;
  lastName?: string | null;
  zipCode?: string | null;
  street?: string | null;
  number?: string | null;
  complement?: string | null;
  neighborhood?: string | null;
  city?: string | null;
  state?: string | null;
  permissions?: string[];
  emailVerified: boolean;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Room {
  id: string;
  name: string;
  description?: string;
  capacity: number;
  resources?: string[];
  colorHex?: string;
  startTime: string;
  endTime: string;
  appointmentBlockDuration: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

export interface Appointment {
  id: string;
  userId: string;
  roomId: string;
  date: string;
  time: string;
  status: AppointmentStatus;
  user?: User;
  room?: Room;
  createdAt: string;
  updatedAt: string;
}

export interface Log {
  id: string;
  userId: string;
  module: string;
  activityType: string;
  description: string;
  previousData?: Record<string, unknown>;
  newData?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
  user?: Pick<User, 'id' | 'name' | 'email'>;
}
