import apiClient from "./client";

export async function fetchCategories() {
  const { data } = await apiClient.get("/categories");
  return data;
}

export async function fetchProducts(params = {}) {
  const cleanParams = {};
  if (params.category) cleanParams.category = params.category;
  if (params.search) cleanParams.search = params.search;
  if (params.availableOnly) cleanParams.available_only = true;
  if (params.vegOnly === true) cleanParams.veg_only = true;
  if (params.vegOnly === false) cleanParams.veg_only = false;
  if (params.featuredOnly) cleanParams.featured_only = true;

  const { data } = await apiClient.get("/products", { params: cleanParams });
  return data;
}

export async function fetchProductDetail(idOrSlug) {
  const { data } = await apiClient.get(`/products/${idOrSlug}`);
  return data;
}

export async function fetchRestaurantSettings() {
  const { data } = await apiClient.get("/settings");
  return data;
}
