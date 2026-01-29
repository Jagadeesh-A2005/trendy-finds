console.log("auth.js loaded");

const express = require("express");
const bcrypt = require("bcrypt");
const router = express.Router();
const authDB = require("../config/auth-db");

/* ======================
   SIGNUP
====================== */
router.post("/signup", async (req, res) => {
  const { name, email, phone, password } = req.body;

  if (!name || !email || !phone || !password) {
    return res.status(400).json({ success: false });
  }

  try {
    const hash = await bcrypt.hash(password, 10);

    authDB.query(
      `INSERT INTO users (name, email, phone, password_hash, role)
       VALUES (?, ?, ?, ?, 'user')`,
      [name, email, phone, hash],
      err => {
        if (err) {
          console.error(err);
          return res.json({ success: false });
        }
        res.json({ success: true });
      }
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
});

/* ======================
   LOGIN (ROLE CHECK)
====================== */
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  authDB.query(
    `SELECT user_id, password_hash, role
     FROM users
     WHERE email = ?`,
    [email],
    async (err, rows) => {
      if (err || rows.length === 0) {
        return res.json({ success: false });
      }

      const user = rows[0];

      const ok = await bcrypt.compare(password, user.password_hash);
      if (!ok) {
        return res.json({ success: false });
      }

      /* ✅ SAVE SESSION */
      req.session.user_id = user.user_id;
      req.session.role = user.role;

      /* ✅ ROLE BASED REDIRECT */
      if (user.role === "admin") {
        return res.json({
          success: true,
          redirect: "/admin/dashboard.html"
        });
      }

      /* NORMAL USER */
      res.json({
        success: true,
        redirect: "/home.html"
      });
    }
  );
});

/* ======================
   LOGOUT
====================== */
router.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.json({ success: true });
  });
});

/* ======================
   SESSION CHECK
====================== */
router.get("/check", (req, res) => {
  res.json({
    loggedIn: !!req.session.user_id,
    user_id: req.session.user_id || null,
    role: req.session.role || null
  });
});

module.exports = router;
