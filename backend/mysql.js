const mysql = require("mysql2");

const conn = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "db_konser" 
});

conn.connect(err => {
  if (err) throw err;
  console.log("MySQL Connected successfully to db_konser!");
});

module.exports = conn;