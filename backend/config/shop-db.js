const mysql = require("mysql2");

/* SHOP DATABASE CONNECTION */
const shopDB = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "shopdb",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

module.exports = shopDB;
