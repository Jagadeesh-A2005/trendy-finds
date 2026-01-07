let page = 1;
const limit = 10;
let loading = false;
let hasMore = true;

const productsDiv = document.getElementById("products");
const loadingText = document.getElementById("loading");

/* LOAD PRODUCTS */
async function loadProducts() {
  if (loading || !hasMore) return;
  loading = true;

  loadingText.style.display = "block";

  const res = await fetch(`/products?page=${page}&limit=${limit}`);
  const data = await res.json();

  if (data.length === 0) {
    hasMore = false;
    loadingText.innerText = "End of the page";
    loadingText.style.display = "block";
    return;
  }

  data.forEach(p => {
    const div = document.createElement("div");
    div.className = "product";

    /* ✅ CLICK → OPEN PRODUCT DETAILS PAGE */
    div.onclick = () => {
      window.open(`/product.html?id=${p.id}`, "_blank");
    };

    div.innerHTML = `
      <img src="/images/${p.image}" alt="${p.name}">
      <h4>${p.name}</h4>
      <strong>₹${p.price}</strong>
    `;

    productsDiv.appendChild(div);
  });

  page++;
  loading = false;
  loadingText.style.display = "none";
}

/* ✅ INFINITE SCROLL (WORKING VERSION) */
window.addEventListener("scroll", () => {
  if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 100) {
    loadProducts();
  }
});

/* SIDEBAR TOGGLE */
document.querySelector(".menu-icon").onclick = () => {
  const sidebar = document.querySelector(".sidebar");
  sidebar.style.left = sidebar.style.left === "0px" ? "-220px" : "0px";
};

/* INITIAL LOAD */
loadProducts();
