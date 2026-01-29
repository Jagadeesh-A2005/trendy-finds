const express = require("express");
const router = express.Router();
const shopDB = require("../config/shop-db");

/* =====================================
   GET PRODUCTS (HOME + SEARCH + CATEGORY)
   /products?page=1&limit=10&search=term&category=men
===================================== */
router.get("/", (req, res) => {
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 10);
  const search = req.query.search || "";
  const category = req.query.category || "";
  const offset = (page - 1) * limit;

  const params = [];
  let where = "WHERE is_active = 1 AND stock > 0";

  if (search) {
    where += " AND name LIKE ?";
    params.push(`%${search}%`);
  }

  if (category) {
    where += " AND category = ?";
    params.push(category);
  }

  params.push(limit, offset);

  shopDB.query(
    `
    SELECT
      product_id,
      name,
      price,
      original_price,
      discount_percent,
      image
    FROM products
    ${where}
    ORDER BY created_at DESC
    LIMIT ? OFFSET ?
    `,
    params,
    (err, rows) => {
      if (err) {
        console.error("PRODUCT FETCH ERROR:", err);
        return res.json([]);
      }
      res.json(rows);
    }
  );
});

/* =====================================
   SEARCH SUGGESTIONS
===================================== */
router.get("/suggest", (req, res) => {
  const q = req.query.q;
  if (!q || q.length < 2) return res.json([]);

  shopDB.query(
    `
    SELECT product_id, name
    FROM products
    WHERE name LIKE ?
    ORDER BY name ASC
    LIMIT 6
    `,
    [`%${q}%`],
    (err, rows) => {
      if (err) return res.json([]);
      res.json(rows);
    }
  );
});

/* =====================================
   SINGLE PRODUCT
===================================== */
router.get("/:id", (req, res) => {
  const id = Number(req.params.id);

  shopDB.query(
    `
    SELECT
      product_id,
      name,
      description,
      price,
      image
    FROM products
    WHERE product_id = ?
      AND is_active = 1
    `,
    [id],
    (err, rows) => {
      if (err || rows.length === 0) {
        return res.status(404).json({});
      }
      res.json(rows[0]);
    }
  );
});

module.exports = router;
