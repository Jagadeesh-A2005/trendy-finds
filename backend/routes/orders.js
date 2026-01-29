console.log("orders.js loaded");

const express = require("express");
const router = express.Router();
const shopDB = require("../config/shop-db");
const sessionAuth = require("../middleware/sessionAuth");
const adminOnly = require("../middleware/adminOnly");

/* =====================================================
   BUY NOW
===================================================== */
router.post("/buy", sessionAuth, (req, res) => {
  const userId = req.session.user_id;
  const { product_id, address_id } = req.body;

  if (!product_id) {
    return res.status(400).json({ success: false });
  }

  if (!address_id) {
    return res.json({ success: false, needAddress: true });
  }

  shopDB.query(
    "SELECT * FROM user_addresses WHERE id=? AND user_id=?",
    [address_id, userId],
    (err, addrRows) => {
      if (err || addrRows.length === 0) {
        return res.status(403).json({ success: false });
      }

      const address = addrRows[0];

      shopDB.query(
        "SELECT price FROM products WHERE product_id=?",
        [product_id],
        (err, prodRows) => {
          if (err || prodRows.length === 0) {
            return res.status(400).json({ success: false });
          }

          const total_amount = prodRows[0].price;

          shopDB.query(
            `
            INSERT INTO orders (user_id, total_amount, status, payment_method)
            VALUES (?, ?, 'pending', 'cod')
            `,
            [userId, total_amount],
            (err, orderResult) => {
              if (err) return res.status(500).json({ success: false });

              const orderId = orderResult.insertId;

              shopDB.query(
                `
                INSERT INTO order_items (order_id, product_id, quantity, price)
                VALUES (?, ?, 1, ?)
                `,
                [orderId, product_id, total_amount],
                err => {
                  if (err) return res.status(500).json({ success: false });

                  shopDB.query(
                    `
                    INSERT INTO order_addresses
                    (order_id, recipient_name, phone, flat_line, landmark, city, pincode)
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                    `,
                    [
                      orderId,
                      address.recipient_name,
                      address.phone,
                      address.flat_line,
                      address.landmark,
                      address.city,
                      address.pincode
                    ],
                    err => {
                      if (err) return res.status(500).json({ success: false });
                      res.json({ success: true, order_id: orderId });
                    }
                  );
                }
              );
            }
          );
        }
      );
    }
  );
});

/* =====================================================
   USER ORDERS (CARD UI)
   URL: GET /orders/user
===================================================== */
router.get("/user", sessionAuth, (req, res) => {
  const userId = req.session.user_id;

  shopDB.query(
    `
    SELECT
      o.id AS order_id,
      p.name AS product_name,
      p.image,
      oi.price,
      o.status,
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
        console.error("USER ORDERS ERROR:", err);
        return res.json([]);
      }
      res.json(rows);
    }
  );
});

/* =====================================================
   ADMIN ORDERS
===================================================== */
router.get("/admin/orders", adminOnly, (req, res) => {
  shopDB.query(
    `
  SELECT
  o.id AS order_id,
  u.email,
  p.name AS product_name,
  o.total_amount,
  o.status,
  o.created_at,
  o.packing_video
    FROM orders o
    JOIN order_items oi ON o.id = oi.order_id
    JOIN products p ON oi.product_id = p.product_id
    JOIN authdb.users u ON o.user_id = u.user_id
    ORDER BY o.created_at DESC
    `,
    (err, rows) => {
      if (err) return res.json([]);
      res.json(rows);
    }
  );
});

/* =====================================================
   ADMIN UPDATE STATUS
===================================================== */
router.post("/admin/orders/update", adminOnly, (req, res) => {
  const { order_id, status } = req.body;
  shopDB.query(
    "UPDATE orders SET status=? WHERE id=?",
    [status, order_id],
    () => res.json({ success: true })
  );
});
/* =========================
   ADMIN: UPDATE PACKING VIDEO
========================= */
router.post("/admin/orders/video", adminOnly, (req, res) => {
  const { order_id, packing_video } = req.body;

  shopDB.query(
    "UPDATE orders SET packing_video=? WHERE id=?",
    [packing_video, order_id],
    err => {
      if (err) {
        console.error(err);
        return res.json({ success: false });
      }
      res.json({ success: true });
    }
  );
});
/* =====================================================
   USER: SINGLE ORDER DETAILS
===================================================== */
router.get("/:orderId", sessionAuth, (req, res) => {
  const userId = req.session.user_id;
  const orderId = req.params.orderId;

  shopDB.query(
    `
    SELECT
      o.id AS order_id,
      o.total_amount,
      o.status,
      o.created_at,
      o.packing_video,

      p.product_id,
      p.name,
      p.description,
      p.price,
      p.image,

      oa.recipient_name,
      oa.phone,
      oa.flat_line,
      oa.city,
      oa.pincode

    FROM orders o
    JOIN order_items oi ON o.id = oi.order_id
    JOIN products p ON oi.product_id = p.product_id
    JOIN order_addresses oa ON o.id = oa.order_id
    WHERE o.id = ? AND o.user_id = ?
    `,
    [orderId, userId],
    (err, rows) => {
      if (err || rows.length === 0) {
        return res.status(404).json({ success: false });
      }
      res.json(rows[0]);
    }
  );
});
/* =====================================================
   USER: CANCEL ORDER
   Only if status = pending
===================================================== */
router.post("/cancel", sessionAuth, (req, res) => {
  const userId = req.session.user_id;
  const { order_id } = req.body;

  if (!order_id) {
    return res.status(400).json({ success: false });
  }

  // 1️⃣ Check order belongs to user & is pending
  shopDB.query(
    `
    SELECT o.status, oi.product_id, oi.quantity
    FROM orders o
    JOIN order_items oi ON o.id = oi.order_id
    WHERE o.id = ? AND o.user_id = ?
    `,
    [order_id, userId],
    (err, rows) => {
      if (err || rows.length === 0) {
        return res.status(403).json({ success: false });
      }

      if (rows[0].status !== "pending") {
        return res.json({
          success: false,
          message: "Order cannot be cancelled"
        });
      }

      const { product_id, quantity } = rows[0];

      // 2️⃣ Restore stock
      shopDB.query(
        "UPDATE products SET stock = stock + ? WHERE product_id = ?",
        [quantity, product_id],
        err => {
          if (err) return res.status(500).json({ success: false });

          // 3️⃣ Delete order data (order_items → addresses → orders)
          shopDB.query(
            "DELETE FROM order_items WHERE order_id = ?",
            [order_id],
            () => {
              shopDB.query(
                "DELETE FROM order_addresses WHERE order_id = ?",
                [order_id],
                () => {
                  shopDB.query(
                    "DELETE FROM orders WHERE id = ?",
                    [order_id],
                    () => res.json({ success: true })
                  );
                }
              );
            }
          );
        }
      );
    }
  );
});

module.exports = router;
