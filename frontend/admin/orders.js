const tbody = document.querySelector("#ordersTable tbody");
const loading = document.getElementById("loading");

async function loadOrders() {
  try {
    const res = await fetch("http://localhost:4000/orders/admin/orders", {
      credentials: "include"
    });

    if (!res.ok) {
      alert("Admin login required");
      window.location.href = "/login.html";
      return;
    }

    const orders = await res.json();
    loading.style.display = "none";

    if (!orders.length) {
      tbody.innerHTML = "<tr><td colspan='6'>No orders found</td></tr>";
      return;
    }

    orders.forEach(o => {
      const tr = document.createElement("tr");

      tr.innerHTML = `
        <td>${o.order_id}</td>
        <td>${o.email || o.user_id}</td>
        <td>${o.product_name}</td>
        <td>₹${o.total_amount}</td>
        <td>${o.status}</td>
        <td>${new Date(o.created_at).toLocaleString()}</td>
      `;

      tbody.appendChild(tr);
    });
  } catch (err) {
    console.error(err);
    loading.textContent = "Failed to load orders";
  }
}

loadOrders();
