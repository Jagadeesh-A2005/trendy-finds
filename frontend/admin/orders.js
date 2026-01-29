const tbody = document.querySelector("#ordersTable tbody");
const loading = document.getElementById("loading");

async function loadOrders() {
  try {
    const res = await fetch("/orders/admin/orders", {
      credentials: "include"
    });

    if (!res.ok) {
      alert("Admin login required");
      window.location.href = "/login.html";
      return;
    }

    const orders = await res.json();
    loading.style.display = "none";
    tbody.innerHTML = "";

    if (!orders.length) {
      tbody.innerHTML = "<tr><td colspan='7'>No orders found</td></tr>";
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
        <td>
          <input 
            type="text"
            placeholder="video.mp4"
            value="${o.packing_video || ""}"
            data-id="${o.order_id}"
            class="video-input"
            style="width:140px"
          >
        </td>
      `;

      tbody.appendChild(tr); // ✅ THIS WAS MISSING
    });

  } catch (err) {
    console.error("Order load failed:", err);
    loading.textContent = "Failed to load orders";
  }
}

/* SAVE VIDEO NAME */
document.addEventListener("change", async e => {
  if (!e.target.classList.contains("video-input")) return;

  const orderId = e.target.dataset.id;
  const videoName = e.target.value;

  const res = await fetch("/orders/admin/orders/video", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      order_id: orderId,
      packing_video: videoName
    })
  });

  const data = await res.json();

  if (!data.success) {
    alert("Failed to save video name");
  }
});

loadOrders();
