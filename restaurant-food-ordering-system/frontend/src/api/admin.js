import apiClient from "./client";

export async function fetchAdminStats() {
  const { data } = await apiClient.get("/admin/stats");
  return data;
}

export async function uploadProductImage(file) {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await apiClient.post("/admin/upload-image", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

export async function fetchAdminCategories() {
  const { data } = await apiClient.get("/admin/categories");
  return data;
}

export async function createAdminCategory(payload) {
  const { data } = await apiClient.post("/admin/categories", payload);
  return data;
}

export async function updateAdminCategory(categoryId, payload) {
  const { data } = await apiClient.put(`/admin/categories/${categoryId}`, payload);
  return data;
}

export async function deleteAdminCategory(categoryId) {
  await apiClient.delete(`/admin/categories/${categoryId}`);
}

export async function fetchAdminProducts() {
  const { data } = await apiClient.get("/admin/products");
  return data;
}

export async function createAdminProduct(payload) {
  const { data } = await apiClient.post("/admin/products", payload);
  return data;
}

export async function updateAdminProduct(productId, payload) {
  const { data } = await apiClient.put(`/admin/products/${productId}`, payload);
  return data;
}

export async function toggleAdminProductAvailability(productId, isAvailable) {
  const { data } = await apiClient.patch(`/admin/products/${productId}/availability`, {
    is_available: isAvailable,
  });
  return data;
}

export async function deleteAdminProduct(productId) {
  await apiClient.delete(`/admin/products/${productId}`);
}

export async function fetchAdminOrders(statusFilter = "All") {
  const params = statusFilter && statusFilter !== "All" ? { status: statusFilter } : {};
  const { data } = await apiClient.get("/admin/orders", { params });
  return data;
}

export async function updateAdminOrderStatus(orderId, status) {
  const { data } = await apiClient.patch(`/admin/orders/${orderId}/status`, { status });
  return data;
}

export async function fetchAdminSettings() {
  const { data } = await apiClient.get("/admin/settings");
  return data;
}

export async function updateAdminSettings(payload) {
  const { data } = await apiClient.put("/admin/settings", payload);
  return data;
}
