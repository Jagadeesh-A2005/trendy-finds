console.log("orders.js loaded");

const express = require("express");
const router = express.Router();
const shopDB = require("../config/shop-db");
const sessionAuth = require("../middleware/sessionAuth");
const adminOnly = require("../middleware/adminOnly");

/* =====================================
   BUY NOW (SINGLE PRODUCT)
===================================== */
router.post("/buy", (req, res) => {
  console.log("BUY ROUTE HIT");
  console.log("SESSION:", req.session);
  console.log("BODY:", req.body);

  const userId = req.session.user_id;
  const { product_id } = req.body;

  if (!userId || !product_id) {
    return res.status(401).json({ success: false });
  }

  /* 1️⃣ Fetch product price */
  shopDB.query(
    "SELECT price FROM products WHERE product_id = ?",
    [product_id],
    (err, rows) => {
      if (err || rows.length === 0) {
        console.error("PRICE FETCH ERROR:", err);
        return res.status(400).json({ success: false });
      }

      const total_amount = rows[0].price;
      const payment_method = "cod"; // for now

      /* 2️⃣ Simulate payment delay (2 sec) */
      setTimeout(() => {

        /* 3️⃣ Insert order */
        shopDB.query(
          `INSERT INTO orders (user_id, total_amount, status, payment_method)
           VALUES (?, ?, ?, ?)`,
          [userId, total_amount, "pending", payment_method],
          (err, result) => {
            if (err) {
              console.error("ORDER INSERT ERROR:", err);
              return res.status(500).json({ success: false });
            }

            const orderId = result.insertId;

            /* 4️⃣ Insert order item */
            shopDB.query(
              `INSERT INTO order_items (order_id, product_id, quantity, price)
               VALUES (?, ?, ?, ?)`,
              [orderId, product_id, 1, total_amount],
              err => {
                if (err) {
                  console.error("ORDER ITEM ERROR:", err);
                  return res.status(500).json({ success: false });
                }

                res.json({
                  success: true,
                  order_id: orderId
                });
              }
            );
          }
        );

      }, 2000);
    }
  );
});

/* =====================================
   USER ORDER HISTORY
===================================== */
/* =====================================
   USER ORDER HISTORY (BASIC VIEW)
===================================== */
router.get("/orders", sessionAuth, (req, res) => {
  const userId = req.session.user_id;

  shopDB.query(
    `
    SELECT 
      o.id AS order_id,
      o.user_id,
      p.name AS product_name,
      o.created_at
    FROM orders o
    JOIN order_items oi ON o.id = oi.order_id
    JOIN products p ON oi.product_id = p.product_id
    WHERE o.user_id = ?
    ORDER BY o.created_at DESC
    `,
    [userId],
    (err, rows) => {
      if (err) {
        console.error(err);
        return res.json([]);
      }
      res.json(rows);
    }
  );
});


/* =====================================
   ADMIN: ALL ORDERS
===================================== */
/* =====================================
   ADMIN: ALL ORDERS (WITH PRODUCTS)
===================================== */
router.get("/admin/orders", adminOnly, (req, res) => {
  shopDB.query(
    `
    SELECT
      o.id AS order_id,
      o.user_id,
      u.email,
      p.name AS product_name,
      o.total_amount,
      o.status,
      o.created_at
    FROM orders o
    JOIN order_items oi ON o.id = oi.order_id
    JOIN products p ON oi.product_id = p.product_id
    JOIN authdb.users u ON o.user_id = u.user_id
    ORDER BY o.created_at DESC
    `,
    (err, rows) => {
      if (err) {
        console.error(err);
        return res.json([]);
      }
      res.json(rows);
    }
  );
});


/* =====================================
   ADMIN: UPDATE ORDER STATUS
===================================== */
router.post("/admin/orders/update", adminOnly, (req, res) => {
  const { order_id, status } = req.body;

  shopDB.query(
    "UPDATE orders SET status=? WHERE id=?",
    [status, order_id],
    () => res.json({ success: true })
  );
});

module.exports = router;
