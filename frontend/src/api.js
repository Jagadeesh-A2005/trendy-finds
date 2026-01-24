const BASE_URL = "http://localhost:4000";

export async function apiFetch(path, options = {}) {
  try {
    const res = await fetch(BASE_URL + path, {
      credentials: "include",               // 🔑 REQUIRED FOR SESSION
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {})
      },
      ...options
    });

    if (!res.ok) {
      throw new Error("API error: " + res.status);
    }

    return await res.json();
  } catch (err) {
    console.error("apiFetch error:", err);
    throw err;
  }
}
