const express = require("express");
const router = express.Router();
const shopDB = require("../config/shop-db");
const sessionAuth = require("../middleware/sessionAuth");

router.post("/address/save", sessionAuth, (req, res) => {
  console.log("ADDRESS SAVE HIT");
  console.log("SESSION:", req.session);
  console.log("BODY:", req.body);

  const userId = req.session.user_id;

  const {
    recipient_name,
    phone,
    flat_line,
    landmark,
    city,
    pincode
  } = req.body;

  if (!recipient_name || !phone || !flat_line || !city || !pincode) {
    console.log("VALIDATION FAILED");
    return res.json({ success: false });
  }

  shopDB.query(
    `
    INSERT INTO user_addresses
      (user_id, recipient_name, phone, flat_line, landmark, city, pincode)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      recipient_name = VALUES(recipient_name),
      phone = VALUES(phone),
      flat_line = VALUES(flat_line),
      landmark = VALUES(landmark),
      city = VALUES(city),
      pincode = VALUES(pincode)
    `,
    [userId, recipient_name, phone, flat_line, landmark, city, pincode],
    (err) => {
      if (err) {
        console.error("DB ERROR:", err);
        return res.json({ success: false });
      }

      console.log("ADDRESS SAVED");
      res.json({ success: true });
    }
  );
});/* ================================
   GET USER ADDRESSES
================================ */
router.get("/address/list", sessionAuth, (req, res) => {
  const userId = req.session.user_id;

  shopDB.query(
    "SELECT id, recipient_name, phone, flat_line, landmark, city, pincode FROM user_addresses WHERE user_id = ?",
    [userId],
    (err, rows) => {
      if (err) {
        console.error(err);
        return res.json([]);
      }
      res.json(rows);
    }
  );
});


module.exports = router;
