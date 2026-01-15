const express = require("express");
const router = express.Router();
const shopDB = require("../config/shop-db");

/* ===== PRODUCT LIST ===== */
router.get("/", (req, res) => {
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 10);
  const offset = (page - 1) * limit;

  shopDB.query(
    `
    SELECT product_id AS id, name, price, image
    FROM products
    WHERE is_active = 1 AND stock > 0
    ORDER BY created_at DESC
    LIMIT ? OFFSET ?
    `,
    [limit, offset],
    (err, rows) => {
      if (err) return res.status(500).json([]);
      res.json(rows);
    }
  );
});

/* ===== SINGLE PRODUCT ===== */
router.get("/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({});

  shopDB.query(
    `
    SELECT product_id AS id, name, description, price, stock, image, category
    FROM products
    WHERE product_id = ? AND is_active = 1
    `,
    [id],
    (err, rows) => {
      if (err || rows.length === 0) return res.status(404).json({});
      res.json(rows[0]);
    }
  );
});

module.exports = router;
