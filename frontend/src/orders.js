console.log("user orders.js loaded");

const express = require("express");
const router = express.Router();
const shopDB = require("../config/shop-db");

/* =====================================
   BUY NOW (SINGLE PRODUCT)
   URL: POST /orders/buy
===================================== */
router.post("/buy", (req, res) => {
  const userId = req.session.user_id;
  const { product_id } = req.body;

  if (!userId || !product_id) {
    return res.status(401).json({ success: false });
  }

  /* 1️⃣ Get product price */
  shopDB.query(
    "SELECT price FROM products WHERE product_id = ?",
    [product_id],
    (err, rows) => {
      if (err || rows.length === 0) {
        return res.status(400).json({ success: false });
      }

      const price = rows[0].price;

      /* 2️⃣ Simulate payment delay */
      setTimeout(() => {

        /* 3️⃣ Create order */
        shopDB.query(
          "INSERT INTO orders (user_id, total_amount, status) VALUES (?,?,?)",
          [userId, price, "pending"],
          (err, result) => {
            if (err) {
              console.error(err);
              return res.status(500).json({ success: false });
            }

            const orderId = result.insertId;

            /* 4️⃣ Create order item */
            shopDB.query(
              `
              INSERT INTO order_items
              (order_id, product_id, quantity, price)
              VALUES (?,?,?,?)
              `,
              [orderId, product_id, 1, price],
              err => {
                if (err) {
                  console.error(err);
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

module.exports = router;
