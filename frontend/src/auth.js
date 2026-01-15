import { apiFetch } from "./api.js";

export function login(email, password) {
  return apiFetch("/login", {
    method: "POST",
    body: JSON.stringify({ email, password })
  });
}

export function signup(name, email, phone, password) {
  return apiFetch("/signup", {
    method: "POST",
    body: JSON.stringify({ name, email, phone, password })
  });
}

export function logout() {
  return apiFetch("/logout", { method: "POST" });
}

export function checkSession() {
  return apiFetch("/check");
}
