const tbody = document.querySelector("#productsTable tbody");
const loading = document.getElementById("loading");
const addBtn = document.getElementById("addProductBtn");
const logoutBtn = document.getElementById("logoutBtn");
const discountBtn = document.getElementById("discountBtn");

discountBtn.addEventListener("click", () => {
  location.href = "/admin/discount.html";
});

addBtn.addEventListener("click", () => {
  location.href = "/admin/add-product.html";
});

/* LOAD PRODUCTS */
async function loadProducts() {
  try {
    const res = await fetch("http://localhost:4000/admin/products", {
      credentials: "include"
    });

    if (!res.ok) {
      alert("Admin login required");
      location.href = "/login.html";
      return;
    }

    const products = await res.json();
    loading.style.display = "none";

    if (!products.length) {
      tbody.innerHTML =
        "<tr><td colspan='5'>No products found</td></tr>";
      return;
    }

    products.forEach(p => {
      const tr = document.createElement("tr");

      tr.innerHTML = `
        <td>${p.product_id}</td>
        <td>${p.name}</td>
        <td>₹${p.price}</td>
        <td>${p.stock}</td>
        <td>${p.is_active ? "Active" : "Inactive"}</td>
      `;

      tbody.appendChild(tr);
    });
  } catch (err) {
    console.error("Failed to load products", err);
    loading.textContent = "Failed to load products";
  }
}

logoutBtn.addEventListener("click", async () => {
  await fetch("/logout", { method: "POST", credentials: "include" });
  location.href = "/login.html";
});

loadProducts();
