const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const authDB = require("../config/auth-db");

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

      const match = await bcrypt.compare(password, user.password_hash);
      if (!match) {
        return res.json({ success: false });
      }

      /* SET SESSION */
      req.session.user_id = user.user_id;
      req.session.role = user.role;

      /* ROLE-BASED REDIRECT */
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

module.exports = router;
