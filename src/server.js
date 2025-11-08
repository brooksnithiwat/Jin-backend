// src/server.js
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import app from "./app.js";

dotenv.config();

// quick env validation
if (!process.env.MONGO_URI) {
  console.error("❌ MONGO_URI is not set in .env");
}
if (!process.env.JWT_SECRET) {
  console.warn("⚠️  JWT_SECRET is not set — authentication will fail without it");
}

// Connect to DB then start server
await connectDB();

const PORT = process.env.PORT || 3000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://127.0.0.1:${PORT}`);
});
