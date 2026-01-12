const express = require("express");
const mysql = require("mysql2");
const bcrypt = require("bcrypt");
const session = require("express-session");
const cors = require("cors");
const path = require("path");
const multer = require("multer");

const app = express();

/* ================= MIDDLEWARE ================= */
app.use(cors({
  origin: "http://localhost:4000",
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
  name: "fsd2.sid",
  secret: "secret-key",
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: "lax"
  }
}));

/* ================= STATIC FILES ================= */
app.use(express.static(path.join(__dirname, "frontend")));

/* ================= DATABASE CONNECTIONS ================= */
const authDB = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "authdb"
});

const shopDB = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "shopdb"
});

/* ================= IMAGE UPLOAD ================= */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "frontend/images"));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});
const upload = multer({ storage });

/* ================= ROOT ================= */
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "frontend", "login.html"));
});

/* ================= AUTH ================= */

/* SIGNUP */
app.post("/signup", async (req, res) => {
  const { name, email, phone, password } = req.body;
  const hash = await bcrypt.hash(password, 10);

  authDB.query(
    `INSERT INTO users (name, email, phone, password_hash)
     VALUES (?, ?, ?, ?)`,
    [name, email, phone, hash],
    err => {
      if (err) return res.json({ success: false });
      res.json({ success: true });
    }
  );
});

/* LOGIN */
app.post("/login", (req, res) => {
  const { email, password } = req.body;

  authDB.query(
    `SELECT user_id, password_hash FROM users WHERE email = ?`,
    [email],
    async (err, rows) => {
      if (err || rows.length === 0) {
        return res.json({ success: false });
      }

      const match = await bcrypt.compare(password, rows[0].password_hash);
      if (!match) return res.json({ success: false });

      req.session.user_id = rows[0].user_id;
      res.json({ success: true });
    }
  );
});

/* LOGOUT */
app.post("/logout", (req, res) => {
  req.session.destroy(() => res.json({ success: true }));
});

/* SESSION CHECK (USED BY HOME PAGE) */
app.get("/check", (req, res) => {
  res.json({
    loggedIn: !!req.session.user_id,
    user_id: req.session.user_id || null
  });
});

/* ================= ADMIN PRODUCT MANAGEMENT ================= */

/* ADD PRODUCT */
app.post("/admin/product/add", upload.single("image"), (req, res) => {
  const userId = req.session.user_id;
  if (!userId) return res.status(401).json({ success: false });

  const { name, description, price, stock, category } = req.body;
  const image = req.file ? req.file.filename : null;

  shopDB.query(
    `INSERT INTO products
     (user_id, name, description, price, stock, image, category, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
    [userId, name, description, price, stock, image, category],
    err => {
      if (err) return res.json({ success: false });
      res.json({ success: true });
    }
  );
});

/* ================= CUSTOMER PRODUCTS ================= */

/* HOME PAGE PRODUCTS */
app.get("/products", (req, res) => {
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 10);
  const offset = (page - 1) * limit;

  shopDB.query(
    `SELECT product_id AS id, name, price, image
     FROM products
     WHERE is_active = 1 AND stock > 0
     ORDER BY created_at DESC
     LIMIT ? OFFSET ?`,
    [limit, offset],
    (err, rows) => res.json(rows || [])
  );
});

/* SINGLE PRODUCT */
app.get("/product/:id", (req, res) => {
  const id = Number(req.params.id);

  shopDB.query(
    `SELECT product_id AS id, name, description, price, image, category
     FROM products
     WHERE product_id = ? AND is_active = 1`,
    [id],
    (err, rows) => {
      if (err || rows.length === 0) return res.status(404).json({});
      res.json(rows[0]);
    }
  );
});

/* ================= CART ================= */

app.post("/cart/add", (req, res) => {
  const userId = req.session.user_id;
  const productId = Number(req.body.product_id);

  if (!userId || !productId) return res.json({ success: false });

  shopDB.query(
    `INSERT INTO cart_items (user_id, product_id, quantity)
     VALUES (?, ?, 1)
     ON DUPLICATE KEY UPDATE quantity = quantity + 1`,
    [userId, productId],
    err => res.json({ success: !err })
  );
});

app.get("/cart", (req, res) => {
  const userId = req.session.user_id;
  if (!userId) return res.json([]);

  shopDB.query(
    `SELECT p.product_id AS id, p.name, p.price, p.image, c.quantity
     FROM cart_items c
     JOIN products p ON c.product_id = p.product_id
     WHERE c.user_id = ?`,
    [userId],
    (err, rows) => res.json(rows || [])
  );
});

app.post("/cart/update", (req, res) => {
  const userId = req.session.user_id;
  const { product_id, action } = req.body;

  const sql =
    action === "increase"
      ? `UPDATE cart_items SET quantity = quantity + 1 WHERE user_id=? AND product_id=?`
      : `UPDATE cart_items SET quantity = GREATEST(quantity - 1, 1) WHERE user_id=? AND product_id=?`;

  shopDB.query(sql, [userId, product_id], () => res.json({ success: true }));
});

app.post("/cart/remove", (req, res) => {
  const userId = req.session.user_id;
  const { product_id } = req.body;

  shopDB.query(
    `DELETE FROM cart_items WHERE user_id=? AND product_id=?`,
    [userId, product_id],
    () => res.json({ success: true })
  );
});

/* ================= WISHLIST ================= */

app.post("/wishlist/add", (req, res) => {
  const userId = req.session.user_id;
  const { product_id, target_price, remind_month } = req.body;

  if (!userId || !product_id) {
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
    [userId, product_id, target_price ?? null, remind_month ?? null],
    (err, result) => {
      if (err) {
        console.error("WISHLIST INSERT ERROR:", err);
        return res.json({ success: false });
      }

      if (result.affectedRows === 0) {
        return res.json({ success: false });
      }

      res.json({ success: true });
    }
  );
});

app.get("/wishlist", (req, res) => {
  const userId = req.session.user_id;
  if (!userId) return res.json([]);

  shopDB.query(
    `SELECT p.product_id AS id, p.name, p.price, p.image,
            w.target_price, w.remind_month, w.alert_type
     FROM wishlist_items w
     JOIN products p ON w.product_id = p.product_id
     WHERE w.user_id = ?`,
    [userId],
    (err, rows) => res.json(rows || [])
  );
});

app.post("/wishlist/remove", (req, res) => {
  const userId = req.session.user_id;
  const { product_id } = req.body;

  shopDB.query(
    `DELETE FROM wishlist_items WHERE user_id=? AND product_id=?`,
    [userId, product_id],
    () => res.json({ success: true })
  );
});

app.post("/wishlist/alerts/seen", (req, res) => {
  const userId = req.session.user_id;

  shopDB.query(
    `UPDATE wishlist_items SET alert_type = NULL WHERE user_id = ?`,
    [userId],
    () => res.json({ success: true })
  );
});

/* ================= SERVER ================= */
app.listen(4000, () => {
  console.log("Server running at http://localhost:4000");
});
