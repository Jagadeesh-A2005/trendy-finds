const express = require("express");
const mysql = require("mysql2");
const path = require("path");

const app = express();

/* DATABASE CONNECTION */
const db = mysql.createConnection({
  host: "127.0.0.1",
  user: "root",
  password: "",
  database: "shopdb"
});

db.connect(err => {
  if (err) {
    console.log("DB ERROR:", err);
    return;
  }
  console.log("DB CONNECTED");
});

/* STATIC FILES */
app.use(express.static(path.join(__dirname, "public")));
app.use("/images", express.static(path.join(__dirname, "public/images")));

/* PRODUCTS LIST (PAGINATION) */
app.get("/products", (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;
  const offset = (page - 1) * limit;

  console.log("PAGE:", page, "OFFSET:", offset);

  db.query(
    "SELECT id, name, price, image, category FROM products ORDER BY id LIMIT ? OFFSET ?",
    [limit, offset],
    (err, rows) => {
      if (err) {
        console.log("SQL ERROR:", err);
        return res.json([]);
      }
      res.json(rows);
    }
  );
});

/* SINGLE PRODUCT (DETAIL PAGE) */
app.get("/product/:id", (req, res) => {
  const id = req.params.id;

  db.query(
    "SELECT * FROM products WHERE id = ?",
    [id],
    (err, rows) => {
      if (err || rows.length === 0) {
        console.log("PRODUCT NOT FOUND:", id);
        return res.status(404).json({});
      }
      res.json(rows[0]);
    }
  );
});

/* START SERVER */
app.listen(3000, () => {
  console.log("SERVER RUNNING ON PORT 3000");
});
