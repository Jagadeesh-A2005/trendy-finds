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
        borderColor: "#ffffff",
        tension: 0.3
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          labels: {
            color: "#ffffff"   // ✅ legend text white
          }
        }
      },
      scales: {
        x: {
          ticks: {
            color: "#ffffff"   // ✅ x-axis labels white
          },
          grid: {
            color: "rgba(255,255,255,0.1)"
          }
        },
        y: {
          ticks: {
            color: "#ffffff"   // ✅ y-axis labels white
          },
          grid: {
            color: "rgba(255,255,255,0.1)"
          }
        }
      }
    }
  });
}

/* ================= TOP PRODUCTS ================= */
let viewsChartInstance = null;

async function loadTopProducts() {
  try {
    const res = await fetch("/admin/top-products", { credentials: "include" });
    const data = await res.json();

    if (!Array.isArray(data) || !data.length) {
      console.warn("No top products data");
      return;
    }

    const labels = data.map(p => p.name || p.product_name);
    const values = data.map(p => p.views ?? p.view_count ?? 0);

    const ctx = document.getElementById("viewsChart").getContext("2d");

    if (viewsChartInstance) {
      viewsChartInstance.destroy();
    }

    viewsChartInstance = new Chart(ctx, {
      type: "bar",
      data: {
        labels,
        datasets: [{
          label: "Views",
          data: values,
          backgroundColor: "#d4a574"
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            labels: {
              color: "#ffffff"   // ✅ legend text white
            }
          }
        },
        scales: {
          x: {
            ticks: {
              color: "#ffffff"   // ✅ product names white
            },
            grid: {
              color: "rgba(255,255,255,0.1)"
            }
          },
          y: {
            beginAtZero: true,
            ticks: {
              color: "#ffffff"   // ✅ values white
            },
            grid: {
              color: "rgba(255,255,255,0.1)"
            }
          }
        }
      }
    });

  } catch (err) {
    console.error("Top products load failed", err);
  }
}

/* ================= SIDEBAR NAV ================= */
document.addEventListener("DOMContentLoaded", () => {

  document.getElementById("ordersNav").onclick = () => {
    location.href = "/admin/orders.html";
  };

  document.getElementById("productsNav").onclick = () => {
    location.href = "/admin/products.html";
  };

  document.getElementById("logoutBtn").onclick = async () => {
    await fetch("/logout", { method: "POST", credentials: "include" });
    location.href = "/login.html";
  };

});

/* ================= INIT ================= */
loadStats();
loadTopProducts();
