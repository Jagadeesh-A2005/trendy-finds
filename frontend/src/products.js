export async function getProducts(
  page = 1,
  limit = 10,
  search = "",
  category = ""
) {
  const params = new URLSearchParams({
    page,
    limit
  });

  if (search) params.append("search", search);
  if (category) params.append("category", category);

  const res = await fetch(`/products?${params.toString()}`, {
    credentials: "include"
  });

  if (!res.ok) {
    throw new Error("Failed to fetch products");
  }

  return res.json();
}

export async function getSuggestions(query) {
  if (!query || query.length < 2) return [];

  const res = await fetch(
    `/products/suggest?q=${encodeURIComponent(query)}`,
    { credentials: "include" }
  );

  if (!res.ok) return [];

  return res.json();
}
