const mysql = require("mysql2");

/* AUTH DATABASE CONNECTION */
const authDB = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "authdb",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

module.exports = authDB;
