console.log("order-details.js loaded");

/* ===============================
   GLOBALS
================================ */

const menuIcon = document.querySelector(".menu-icon");
const sidebar = document.querySelector(".sidebar");
const cartBtn = document.getElementById("cartBtn");
const wishlistBtn = document.getElementById("wishlistBtn");
const cancelBtn = document.getElementById("cancelOrderBtn");
const cancelMsg = document.getElementById("cancelMsg");

let currentOrder = null;

/* ===============================
   NAV
================================ */

if (menuIcon && sidebar) {
  menuIcon.onclick = () => sidebar.classList.toggle("open");
}
if (cartBtn) cartBtn.onclick = () => location.href = "/cart.html";
if (wishlistBtn) wishlistBtn.onclick = () => location.href = "/wishlist.html";

/* ===============================
   GET ORDER ID
================================ */

const params = new URLSearchParams(window.location.search);
const orderId = params.get("order_id");   // ✅ SINGLE PARAM NAME

if (!orderId) {
  alert("Invalid order");
  location.href = "/orders.html";
}

/* ===============================
   LOAD ORDER DETAILS
================================ */

async function loadOrderDetails() {
  try {
    const res = await fetch(`/orders/${orderId}`, {
      credentials: "include"
    });

    if (!res.ok) {
      alert("Order not found");
      location.href = "/orders.html";
      return;
    }

    const data = await res.json();
    currentOrder = data;

    console.log("ORDER DATA:", data);

    /* PRODUCT */
    document.getElementById("productImage").src = `/images/${data.image}`;
    document.getElementById("productName").textContent = data.name;
    document.getElementById("productDesc").textContent =
      data.description || "No description available";

    /* BILLING */
    document.getElementById("billingAmount").textContent =
      `₹${data.total_amount}`;

    /* TRACKING */
    setTracking(data.status);

    /* VIDEO (TEXT ONLY AS PER YOUR HTML) */
    document.getElementById("video").textContent =
      data.packing_video || "Video will be uploaded soon";

    /* CANCEL BUTTON */
    setupCancelButton();

  } catch (err) {
    console.error(err);
    alert("Failed to load order");
  }
}

/* ===============================
   TRACKING
================================ */

function setTracking(status) {
  const steps = ["step-placed", "step-packed", "step-shipped", "step-delivered"];

  let active = true;

  steps.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;

    if (active) el.classList.add("active");
    if (id.includes(status)) active = false;
  });
}

/* ===============================
   CANCEL ORDER
================================ */

function setupCancelButton() {
  if (!cancelBtn || !currentOrder) return;

  if (currentOrder.status !== "pending") {
    cancelBtn.style.display = "none";
    return;
  }

  cancelBtn.onclick = async () => {
    if (!confirm("Are you sure you want to cancel this order?")) return;

    const res = await fetch("/orders/cancel", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        order_id: currentOrder.order_id
      })
    });

    const result = await res.json();

    if (!result.success) {
      cancelMsg.textContent = "Unable to cancel order";
      return;
    }

    alert("Order cancelled successfully");
    location.href = "/orders.html";
  };
}

/* ===============================
   INIT
================================ */

loadOrderDetails();
