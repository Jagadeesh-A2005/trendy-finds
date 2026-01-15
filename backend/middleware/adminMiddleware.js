const authDB = require("../config/auth-db");

module.exports = (req, res, next) => {
  const userId = req.session.user_id;
  if (!userId) return res.status(401).json({ success: false });

  authDB.query(
    "SELECT role FROM users WHERE user_id = ?",
    [userId],
    (err, rows) => {
      if (err || rows.length === 0) {
        return res.status(403).json({ success: false });
      }

      if (rows[0].role !== "admin") {
        return res.status(403).json({ success: false });
      }

      next();
    }
  );
};
