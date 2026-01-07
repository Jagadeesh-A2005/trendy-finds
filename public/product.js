const params = new URLSearchParams(window.location.search);
const id = params.get("id");

async function loadProduct() {
  const res = await fetch(`/product/${id}`);
  const p = await res.json();

  document.getElementById("productImage").src = `/images/${p.image}`;
  document.getElementById("productName").innerText = p.name;
  document.getElementById("productPrice").innerText = `₹${p.price}`;
  document.getElementById("productCategory").innerText = p.category;
}

loadProduct();
