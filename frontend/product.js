const params = new URLSearchParams(window.location.search);
const productId = params.get("id");

const msgEl = document.getElementById("msg");
const cartBtn = document.getElementById("addToCartBtn");
const wishlistBtn = document.getElementById("wishlistBtn");

/* ADD TO CART */
cartBtn.addEventListener("click", async () => {
  const res = await fetch("/cart/add", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ product_id: productId })
  });

  const data = await res.json();
  msgEl.textContent = data.success ? "Added to cart" : "Cart failed";
});

/* ADD TO WISHLIST */
wishlistBtn.addEventListener("click", async () => {
  wishlistBtn.classList.add("active");

  const res = await fetch("/wishlist/add", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ product_id: productId })
  });

  const data = await res.json();
  msgEl.textContent = data.success ? "Added to wishlist" : "Wishlist failed";

  setTimeout(() => wishlistBtn.classList.remove("active"), 300);
});
