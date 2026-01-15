const express = require("express");
const router = express.Router();
const shopDB = require("../config/shop-db");

/* =========================
   ADD TO CART
========================= */
router.post("/cart/add", (req, res) => {
  const userId = req.session.user_id;
  const productId = Number(req.body.product_id);

  if (!userId || !productId) {
    return res.json({ success: false });
  }

  shopDB.query(
    `
    INSERT INTO cart_items (user_id, product_id, quantity)
    VALUES (?, ?, 1)
    ON DUPLICATE KEY UPDATE quantity = quantity + 1
    `,
    [userId, productId],
    err => {
      if (err) {
        console.error("ADD TO CART ERROR:", err);
        return res.json({ success: false });
      }
      res.json({ success: true });
    }
  );
});

/* =========================
   GET CART
========================= */
router.get("/cart", (req, res) => {
  const userId = req.session.user_id;
  if (!userId) return res.json([]);

  shopDB.query(
    `
    SELECT
      p.product_id AS id,
      p.name,
      p.price,
      p.image,
      c.quantity
    FROM cart_items c
    JOIN products p ON c.product_id = p.product_id
    WHERE c.user_id = ?
    `,
    [userId],
    (err, rows) => {
      if (err) {
        console.error("GET CART ERROR:", err);
        return res.json([]);
      }
      res.json(rows);
    }
  );
});

/* =========================
   UPDATE QUANTITY
========================= */
router.post("/cart/update", (req, res) => {
  const userId = req.session.user_id;
  const { product_id, action } = req.body;

  const sql =
    action === "increase"
      ? `UPDATE cart_items SET quantity = quantity + 1 WHERE user_id=? AND product_id=?`
      : `UPDATE cart_items SET quantity = GREATEST(quantity - 1, 1) WHERE user_id=? AND product_id=?`;

  shopDB.query(sql, [userId, product_id], () => {
    res.json({ success: true });
  });
});

/* =========================
   REMOVE FROM CART
========================= */
router.post("/cart/remove", (req, res) => {
  const userId = req.session.user_id;
  const { product_id } = req.body;

  shopDB.query(
    `DELETE FROM cart_items WHERE user_id=? AND product_id=?`,
    [userId, product_id],
    () => res.json({ success: true })
  );
});

module.exports = router;
