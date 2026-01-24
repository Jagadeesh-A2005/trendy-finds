const express = require("express");
const router = express.Router();
const shopDB = require("../config/shop-db");
const sessionAuth = require("../middleware/sessionAuth");

/* ADD / UPDATE WISHLIST ITEM */
router.post("/wishlist/add", sessionAuth, (req, res) => {
  const userId = req.session.user_id;
  const { product_id, target_price = null, remind_month = null } = req.body;

  if (!product_id) {
    return res.json({ success: false });
  }

  const sql = `
    INSERT INTO wishlist_items (user_id, product_id, target_price, remind_month)
    VALUES (?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      target_price = VALUES(target_price),
      remind_month = VALUES(remind_month)
  `;

  shopDB.query(
    sql,
    [userId, product_id, target_price, remind_month],
    (err) => {
      if (err) {
        console.error("WISHLIST ADD ERROR:", err);
        return res.json({ success: false });
      }
      res.json({ success: true });
    }
  );
});

/* GET USER WISHLIST */
router.get("/wishlist", sessionAuth, (req, res) => {
  const userId = req.session.user_id;

  shopDB.query(
    `
    SELECT 
      p.product_id AS id,
      p.name,
      p.price,
      p.image,
      w.target_price,
      w.remind_month,
      w.alert_type
    FROM wishlist_items w
    JOIN products p ON w.product_id = p.product_id
    WHERE w.user_id = ?
    `,
    [userId],
    (err, rows) => {
      if (err) {
        console.error("WISHLIST FETCH ERROR:", err);
        return res.json([]);
      }
      res.json(rows || []);
    }
  );
});

/* REMOVE WISHLIST ITEM */
router.post("/wishlist/remove", sessionAuth, (req, res) => {
  const userId = req.session.user_id;
  const { product_id } = req.body;

  if (!product_id) {
    return res.json({ success: false });
  }

  shopDB.query(
    `DELETE FROM wishlist_items WHERE user_id = ? AND product_id = ?`,
    [userId, product_id],
    (err) => {
      if (err) {
        console.error("WISHLIST REMOVE ERROR:", err);
        return res.json({ success: false });
      }
      res.json({ success: true });
    }
  );
});

/* MARK ALERTS AS SEEN */
router.post("/wishlist/alerts/seen", sessionAuth, (req, res) => {
  const userId = req.session.user_id;

  shopDB.query(
    `UPDATE wishlist_items SET alert_type = NULL WHERE user_id = ?`,
    [userId],
    (err) => {
      if (err) {
        console.error("WISHLIST ALERT CLEAR ERROR:", err);
        return res.json({ success: false });
      }
      res.json({ success: true });
    }
  );
});

module.exports = router;
