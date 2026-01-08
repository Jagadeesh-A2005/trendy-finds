const express = require("express");
const mysql = require("mysql2");
const bcrypt = require("bcrypt");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

const db = mysql.createConnection({
  host: "127.0.0.1",
  user: "root",
  password: "",
  database: "authdb"
});

db.connect(err => {
  if (err) {
    console.log("DB ERROR:", err);
    return;
  }
  console.log("AUTH DB CONNECTED");
});

/* SIGNUP */
app.post("/signup", async (req, res) => {
  const { name, email, phone, password } = req.body;

  db.query(
    "SELECT id FROM users WHERE email = ?",
    [email],
    async (err, rows) => {
      if (rows.length > 0) {
        return res.json({ success: false, message: "Email already registered" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      db.query(
        "INSERT INTO users (name, email, phone, password) VALUES (?, ?, ?, ?)",
        [name, email, phone, hashedPassword],
        () => {
          res.json({ success: true });
        }
      );
    }
  );
});

/* LOGIN */
app.post("/login", (req, res) => {
  const { email, password } = req.body;

  db.query(
    "SELECT * FROM users WHERE email = ?",
    [email],
    async (err, rows) => {
      if (rows.length === 0) {
        return res.json({ success: false, message: "No user found" });
      }

      const user = rows[0];
      const match = await bcrypt.compare(password, user.password);

      if (!match) {
        return res.json({ success: false, message: "Invalid password" });
      }

      res.json({ success: true });
    }
  );
});

app.listen(4000, () => {
  console.log("AUTH SERVER RUNNING ON 4000");
});
