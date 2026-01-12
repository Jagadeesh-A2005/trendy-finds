const express = require("express");
const bcrypt = require("bcrypt");
const router = express.Router();
const db = require("./db"); // authdb connection

router.post("/signup", async (req, res) => {
  const { name, email, phone, password } = req.body;

  if (!name || !email || !phone || !password) {
    return res.json({ success: false, message: "All fields required" });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    const sql = `
      INSERT INTO users (name, email, phone, password_hash)
      VALUES (?, ?, ?, ?)
    `;

    db.query(sql, [name, email, phone, hashedPassword], (err) => {
      if (err) {
        if (err.code === "ER_DUP_ENTRY") {
          return res.json({ success: false, message: "Email already exists" });
        }
        return res.json({ success: false, message: "Signup failed" });
      }

      res.json({ success: true });
    });

  } catch (err) {
    res.json({ success: false, message: "Server error" });
  }
});

module.exports = router;
