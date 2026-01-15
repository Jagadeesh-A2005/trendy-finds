export async function getProducts(page = 1, limit = 10) {
  try {
    const res = await fetch(
      "http://localhost:4000/products?page=" + page + "&limit=" + limit,
      { credentials: "include" }
    );

    if (!res.ok) throw new Error("Failed");
    return await res.json();
  } catch (e) {
    console.error(e);
    return [];
  }
}
