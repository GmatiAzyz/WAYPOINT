import { api } from "@/lib/axios-config";

// User data returned by the backend
export type AuthUser = {
  _id: string;
  firstName: string;
  lastName: string;
  userName: string;
  email: string;
  role: "customer" | "provider" | "admin";
  providerType?: "driver" | "courier" | "company";
  subscriptionState?: "active" | "trial" | "expired" | "none";
};

// Registration payload
export type RegisterData = {
  firstName: string;
  lastName: string;
  userName: string;
  email: string;
  dateOfBirth: string;
  tel: string;
  password: string;
  wantsToBeProvider: boolean;
  providerType?: "driver" | "courier" | "company";
};

// Response types
type AuthResponse = {
  user: AuthUser;
};

type MessageResponse = {
  message: string;
};

// POST /api/auth/register
export const register = async (data: RegisterData): Promise<AuthUser> => {
  const response = await api.post<AuthResponse>("/auth/register", data);
  return response.data.user;
};

// POST /api/auth/login
export const login = async (
  identity: string,
  password: string,
): Promise<AuthUser> => {
  const response = await api.post<AuthResponse>("/auth/login", {
    identity,
    password,
  });

  return response.data.user;
};

// GET /api/auth/me
export const getMe = async (): Promise<AuthUser> => {
  const response = await api.get<AuthResponse>("/auth/me");
  return response.data.user;
};

// POST /api/auth/refresh
let refreshPromise: Promise<void> | null = null;

export const refreshSession = (): Promise<void> => {
  if (!refreshPromise) {
    refreshPromise = api
      .post<MessageResponse>("/auth/refresh")
      .then(() => undefined)
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
};

// POST /api/auth/logout
export const logout = async (): Promise<void> => {
  await api.post<MessageResponse>("/auth/logout");
};

// POST /api/auth/logout-all
export const logoutAll = async (): Promise<void> => {
  await api.post<MessageResponse>("/auth/logout-all");
};




export const changePassword = async (
  currentPassword: string,
  newPassword: string,
): Promise<string> => {
  const response = await api.post<MessageResponse>("/auth/change-password", {
    currentPassword,
    newPassword,
  });

  return response.data.message;
};

