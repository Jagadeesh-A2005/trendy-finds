const tbody = document.getElementById("productList");
const applyBtn = document.getElementById("applyBtn");

let products = [];

async function loadProducts() {
  const res = await fetch("/admin/products", { credentials: "include" });
  products = await res.json();

  products.forEach(p => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><input type="checkbox" value="${p.product_id}"></td>
      <td>${p.name}</td>
      <td>₹${p.price}</td>
    `;
    tbody.appendChild(tr);
  });
}

applyBtn.onclick = async () => {
  const checked = [...tbody.querySelectorAll("input:checked")]
    .map(cb => cb.value);

  if (!checked.length) {
    alert("Select products");
    return;
  }

  const discount = document.getElementById("discountPercent").value;
  const newPrice = document.getElementById("newPrice").value;

  const res = await fetch("/admin/products/discount", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      productIds: checked,
      discount,
      newPrice
    })
  });

  const data = await res.json();
  if (data.success) {
    alert("Discount applied");
    location.reload();
  }
};

loadProducts();
