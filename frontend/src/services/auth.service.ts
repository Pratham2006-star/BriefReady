import type { User } from "@/types";
import { apiRequest, jsonBody } from "./api-client";

export async function getCurrentUser(): Promise<User> {
  const response = await apiRequest<{ user: User }>("/auth/me");
  return response.user;
}

export async function loginAccount(email: string, password: string): Promise<User> {
  const response = await apiRequest<{ user: User }>("/auth/login", {
    method: "POST",
    body: jsonBody({ email, password }),
  });
  return response.user;
}

export async function registerAccount(name: string, email: string, password: string): Promise<User> {
  const response = await apiRequest<{ user: User }>("/auth/register", {
    method: "POST",
    body: jsonBody({ name, email, password }),
  });
  return response.user;
}

export async function logoutAccount(): Promise<void> {
  await apiRequest<void>("/auth/logout", { method: "POST" });
}
