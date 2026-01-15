import { apiFetch } from "./api.js";

export function addWishlist(product_id, target_price = null, remind_month = null) {
  return apiFetch("/wishlist/add", {
    method: "POST",
    body: JSON.stringify({ product_id, target_price, remind_month })
  });
}

export function getWishlist() {
  return apiFetch("/wishlist");
}

export function removeWishlist(product_id) {
  return apiFetch("/wishlist/remove", {
    method: "POST",
    body: JSON.stringify({ product_id })
  });
}

export function markAlertsSeen() {
  return apiFetch("/wishlist/alerts/seen", {
    method: "POST"
  });
}
