require("dotenv").config();
const pool = require("./config/db");

(async () => {
  try {
    await pool.query("SELECT 1");
    console.log("✅ Database connected successfully");
    process.exit(0);
  } catch (error) {
    console.error("❌ Database connection failed:", error.message);
    process.exit(1);
  }
})();
