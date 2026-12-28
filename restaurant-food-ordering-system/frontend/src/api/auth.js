import apiClient from "./client";

export async function registerCustomer(payload) {
  const { data } = await apiClient.post("/auth/register", payload);
  return data;
}

export async function loginCustomer(payload) {
  const { data } = await apiClient.post("/auth/login", payload);
  return data;
}

export async function loginAdmin(payload) {
  const { data } = await apiClient.post("/auth/admin/login", payload);
  return data;
}

export async function fetchCurrentUser() {
  const { data } = await apiClient.get("/auth/me");
  return data;
}
