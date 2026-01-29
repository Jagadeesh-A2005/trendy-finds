const express = require("express");
const router = express.Router();
const shopDB = require("../config/shop-db");
const adminOnly = require("../middleware/adminMiddleware");

/* DASHBOARD STATS */
router.get("/stats", adminOnly, (req, res) => {
  /* TOTAL REVENUE + ORDERS */
  shopDB.query(
    `
    SELECT
      IFNULL(SUM(total_amount), 0) AS totalRevenue,
      COUNT(*) AS totalOrders
    FROM orders
    WHERE status != 'cancelled'
    `,
    (err, totals) => {
      if (err) {
        console.error(err);
        return res.json({
          totalRevenue: 0,
          totalOrders: 0,
          revenueByDay: []
        });
      }

      /* REVENUE BY DAY (LAST 7 DAYS) */
      shopDB.query(
        `
        SELECT
          DATE(created_at) AS date,
          SUM(total_amount) AS amount
        FROM orders
        WHERE status != 'cancelled'
          AND created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
        GROUP BY DATE(created_at)
        ORDER BY DATE(created_at)
        `,
        (err, daily) => {
          if (err) {
            console.error(err);
            return res.json({
              totalRevenue: totals[0].totalRevenue,
              totalOrders: totals[0].totalOrders,
              revenueByDay: []
            });
          }

          res.json({
            totalRevenue: totals[0].totalRevenue,
            totalOrders: totals[0].totalOrders,
            revenueByDay: daily
          });
        }
      );
    }
  );
});

     
       

/* TOP VIEWED PRODUCTS */
/* TOP VIEWED PRODUCTS */
/* TOP VIEWED PRODUCTS */
router.get("/top-products", adminOnly, (req, res) => {
  shopDB.query(
    `
    SELECT name, views
    FROM products
    ORDER BY views DESC
    LIMIT 5
    `,
    (err, rows) => {
      if (err) {
        console.error("Top products SQL error:", err);
        return res.status(500).json({ message: "Failed to load top products" });
      }

      res.json(rows);
    }
  );
});



/* ADMIN: ALL PRODUCTS */
router.get("/products", adminOnly, (req, res) => {
  shopDB.query(
    `SELECT product_id, name, price, stock, is_active
     FROM products
     ORDER BY created_at DESC`,
    (err, rows) => {
      if (err) {
        console.error(err);
        return res.json([]);
      }
      res.json(rows);
    }
  );
});
/* ===========================
   ADD PRODUCT
=========================== */
router.post("/products/add", adminOnly, (req, res) => {
  const {
    name,
    description,
    price,
    stock,
    image,
    category,
    is_active
  } = req.body;

  const user_id = 3; // default admin

  shopDB.query(
    `
    INSERT INTO products
    (user_id, name, description, price, stock, image, category, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      user_id,
      name,
      description || null,
      price,
      stock,
      image,
      category,
      is_active ? 1 : 0
    ],
    err => {
      if (err) {
        console.error("ADD PRODUCT ERROR:", err);
        return res.json({ success: false });
      }
      res.json({ success: true });
    }
  );
});
/* ===========================
   APPLY DISCOUNT
=========================== */
router.post("/products/discount", adminOnly, (req, res) => {
  const { productIds, discount, newPrice } = req.body;

  if (!productIds || !productIds.length) {
    return res.json({ success: false });
  }

  let query = "";
  let params = [];

  if (newPrice) {
    query = `
      UPDATE products
      SET
        original_price = IFNULL(original_price, price),
        price = ?,
        discount_percent = NULL
      WHERE product_id IN (?)
    `;
    params = [newPrice, productIds];
  } else {
    query = `
      UPDATE products
      SET
        original_price = IFNULL(original_price, price),
        price = ROUND(price - (price * ? / 100)),
        discount_percent = ?
      WHERE product_id IN (?)
    `;
    params = [discount, discount, productIds];
  }

  shopDB.query(query, params, err => {
    if (err) {
      console.error(err);
      return res.json({ success: false });
    }
    res.json({ success: true });
  });
});



module.exports = router;
