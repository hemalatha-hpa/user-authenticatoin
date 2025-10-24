import mysql from "mysql2/promise";

const pool = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "auth", // your DB name
  waitForConnections: true,
  connectionLimit: 10,
});

export const query = async (sql, params) => {
  const [results] = await pool.execute(sql, params);
  return results;
};
 console.log("db is connected");
 