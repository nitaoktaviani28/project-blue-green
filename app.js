const express = require("express");
const mysql = require("mysql2/promise");
const path = require("path");

const app = express();
const PORT = 3000;

const APP_VERSION = process.env.APP_VERSION || "1.0.0";
const APP_COLOR = process.env.APP_COLOR || "blue";

const db = mysql.createPool({
  host: process.env.DB_HOST || "mysql-service",
  user: process.env.DB_USER || "appuser",
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || "logindb",
  waitForConnections: true,
  connectionLimit: 5
});

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/health", async (req, res) => {
  try {
    await db.query("SELECT 1");
    res.json({ status: "healthy" });
  } catch (error) {
    res.status(503).json({ status: "unhealthy" });
  }
});

app.get("/version", (req, res) => {
  res.json({
    application: "blue-green-login",
    version: APP_VERSION,
    environment: APP_COLOR
  });
});

app.post("/api/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    const [users] = await db.execute(
      "SELECT id, username FROM users WHERE username = ? AND password = ?",
      [username, password]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password"
      });
    }

    res.json({
      success: true,
      message: "Login successful!",
      username: users[0].username,
      version: APP_VERSION,
      environment: APP_COLOR
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Application running on port ${PORT}`);
  console.log(`Version: ${APP_VERSION}`);
  console.log(`Environment: ${APP_COLOR}`);
});
