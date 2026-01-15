/* ================= STATS ================= */
async function loadStats() {
  const res = await fetch("/admin/stats", { credentials: "include" });
  const data = await res.json();

  document.getElementById("revenue").textContent = `₹${data.totalRevenue}`;
  document.getElementById("orders").textContent = data.totalOrders;

  new Chart(document.getElementById("revenueChart"), {
    type: "line",
    data: {
      labels: data.revenueByDay.map(r => r.date),
      datasets: [{
        label: "Revenue",
        data: data.revenueByDay.map(r => r.amount),
        borderColor: "black",
        tension: 0.3
      }]
    }
  });
}

/* ================= TOP PRODUCTS ================= */
async function loadTopProducts() {
  const res = await fetch("/admin/top-products", { credentials: "include" });
  const data = await res.json();

  new Chart(document.getElementById("viewsChart"), {
    type: "bar",
    data: {
      labels: data.map(p => p.name),
      datasets: [{
        label: "Views",
        data: data.map(p => p.views),
        backgroundColor: "#444"
      }]
    }
  });
}

/* ================= SIDEBAR NAV ================= */
document.addEventListener("DOMContentLoaded", () => {
  const ordersNav = document.getElementById("ordersNav");
  const productsNav = document.getElementById("productsNav");
  const logoutBtn = document.getElementById("logoutBtn");

  if (ordersNav) {
    ordersNav.addEventListener("click", () => {
      window.location.href = "/admin/orders.html";
    });
  }

  if (productsNav) {
    productsNav.addEventListener("click", () => {
      window.location.href = "/admin/products.html";
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      await fetch("/logout", { method: "POST", credentials: "include" });
      location.href = "/login.html";
    });
  }
});


/* ================= INIT ================= */
loadStats();
loadTopProducts();
