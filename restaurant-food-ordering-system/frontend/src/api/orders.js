import apiClient from "./client";

export async function fetchAddresses() {
  const { data } = await apiClient.get("/addresses");
  return data;
}

export async function createAddress(payload) {
  const { data } = await apiClient.post("/addresses", payload);
  return data;
}

export async function deleteAddress(addressId) {
  await apiClient.delete(`/addresses/${addressId}`);
}

export async function previewOrderTotals(items) {
  const { data } = await apiClient.post("/orders/preview", { items });
  return data;
}

export async function placeOrder(payload) {
  const { data } = await apiClient.post("/orders", payload);
  return data;
}

export async function fetchMyOrders() {
  const { data } = await apiClient.get("/orders/my");
  return data;
}

export async function fetchOrderById(idOrNumber) {
  const { data } = await apiClient.get(`/orders/${idOrNumber}`);
  return data;
}
