import { apiFetch } from "./api.js";

export function addToCart(product_id) {
  return apiFetch("/cart/add", {
    method: "POST",
    body: JSON.stringify({ product_id })
  });
}

export function getCart() {
  return apiFetch("/cart");
}

export function updateCart(product_id, action) {
  return apiFetch("/cart/update", {
    method: "POST",
    body: JSON.stringify({ product_id, action })
  });
}

export function removeFromCart(product_id) {
  return apiFetch("/cart/remove", {
    method: "POST",
    body: JSON.stringify({ product_id })
  });
}
