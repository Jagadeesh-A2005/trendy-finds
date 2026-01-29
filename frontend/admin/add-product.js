const form = document.getElementById("productForm");

form.addEventListener("submit", async e => {
  e.preventDefault();

  const formData = new FormData(form);

  // Only filename, not upload yet
  const imageFile = formData.get("image");
  formData.set("image", imageFile.name);

  const payload = Object.fromEntries(formData.entries());
  payload.is_active = payload.is_active ? 1 : 0;

  const res = await fetch("/admin/products/add", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload)
  });

  const data = await res.json();

  if (data.success) {
    alert("Product added");
    location.href = "/admin/products.html";
  } else {
    alert("Failed to add product");
  }
});
