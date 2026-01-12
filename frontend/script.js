document.getElementById("wishlistBtn").addEventListener("click", () => {
  window.location.href = "wishlist.html";
});

/* =========================
   AUTH CHECK (SESSION)
========================= */
fetch("/check", { credentials: "include" })
  .then(res => res.json())
  .then(data => {
    if (!data.user_id) {
      window.location.href = "login.html";
    }
  })
  .catch(() => {
    window.location.href = "login.html";
  });

/* =========================
   PRODUCT LOADING LOGIC
========================= */
let page = 1;
const limit = 10;
let loading = false;
let hasMore = true;

const productsDiv = document.getElementById("products");
const loadingText = document.getElementById("loading");

async function loadProducts() {
  if (loading || !hasMore) return;
  loading = true;

  loadingText.style.display = "block";

  try {
    const res = await fetch(`/products?page=${page}&limit=${limit}`, {
      credentials: "include"
    });

    const data = await res.json();

    if (!Array.isArray(data) || data.length === 0) {
      hasMore = false;
      loadingText.innerText = "End of the page";
      loadingText.style.display = "block";
      return;
    }

    data.forEach(p => {
      const div = document.createElement("div");
      div.className = "product";

      div.onclick = () => {
        window.location.href = `product.html?id=${p.id}`;
      };

      div.innerHTML = `
        <img src="/images/${p.image}" alt="${p.name}">
        <h4>${p.name}</h4>
        <strong>₹${p.price}</strong>
      `;

      productsDiv.appendChild(div);
    });

    page++;
  } catch (err) {
    console.error("Error loading products:", err);
  }

  loading = false;
  loadingText.style.display = "none";
}

/* =========================
   INFINITE SCROLL
========================= */
window.addEventListener("scroll", () => {
  if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 100) {
    loadProducts();
  }
});

/* =========================
   SIDEBAR TOGGLE (FIXED)
========================= */
document.querySelector(".menu-icon").addEventListener("click", () => {
  const sidebar = document.querySelector(".sidebar");
  sidebar.style.left = sidebar.style.left === "0px" ? "-220px" : "0px";
});
/*____________________________
 cart function
 ________________________________*/
 document.getElementById("cartBtn").addEventListener("click", () => {
  window.location.href = "cart.html";
});
/*_______________ wishalert_______________*/
async function loadWishlistAlerts() {
  const res = await fetch("/wishlist/alerts", { credentials: "include" });
  const data = await res.json();

  const badge = document.getElementById("wishAlert");

  if (data.count > 0) {
    badge.innerText = `(${data.count})`;
    badge.style.display = "inline";
  } else {
    badge.style.display = "none";
  }
}

loadWishlistAlerts();

/*------------------------*/
/* =========================
   INITIAL LOAD
========================= */
loadProducts();
