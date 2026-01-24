const express = require("express");
const bcrypt = require("bcrypt");
const router = express.Router();
const authDB = require("../config/auth-db");

/* SIGNUP */
router.post("/signup", async (req, res) => {
  const { name, email, phone, password } = req.body;

  if (!name || !email || !phone || !password) {
    return res.status(400).json({ success: false, message: "All fields required" });
  }

  try {
    const hash = await bcrypt.hash(password, 10);

    authDB.query(
      `INSERT INTO users (name, email, phone, password_hash)
       VALUES (?, ?, ?, ?)`,
      [name, email, phone, hash],
      (err) => {
        if (err) {
          if (err.code === "ER_DUP_ENTRY") {
            return res.json({ success: false, message: "Email already exists" });
          }
          return res.status(500).json({ success: false });
        }
        res.json({ success: true });
      }
    );
  } catch {
    res.status(500).json({ success: false });
  }
});

module.exports = router;
