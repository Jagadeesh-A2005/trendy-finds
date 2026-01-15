const express = require("express");
const bcrypt = require("bcrypt");
const router = express.Router();
const authDB = require("../config/auth-db");


/* SIGNUP */
router.post("/signup", async (req, res) => {
  const { name, email, phone, password } = req.body;
  if (!name || !email || !phone || !password)
    return res.status(400).json({ success: false });

  const hash = await bcrypt.hash(password, 10);

  authDB.query(
    "INSERT INTO users (name,email,phone,password_hash) VALUES (?,?,?,?)",
    [name, email, phone, hash],
    err => {
      if (err) return res.json({ success: false });
      res.json({ success: true });
    }
  );
});

/* LOGIN */
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  authDB.query(
    "SELECT user_id,password_hash FROM users WHERE email=?",
    [email],
    async (err, rows) => {
      if (err || rows.length === 0)
        return res.json({ success: false });

      const ok = await bcrypt.compare(password, rows[0].password_hash);
      if (!ok) return res.json({ success: false });

      req.session.user_id = rows[0].user_id;
      res.json({ success: true });
    }
  );
});

/* LOGOUT */
router.post("/logout", (req, res) => {
  req.session.destroy(() => res.json({ success: true }));
});

/* SESSION CHECK */
router.get("/check", (req, res) => {
  res.json({
    loggedIn: !!req.session.user_id,
    user_id: req.session.user_id || null
  });
});

module.exports = router;
