// src/app.js
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import cors from "cors";

import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/user.js";
import portfolioRoutes from "./routes/portfolio.js";
import portfolioRoutesV2 from "./routes/portfolio.v2.js";
import userRoutesV2 from "./routes/user.v2.js";

const app = express();
app.use(express.json());

// Allow frontend to contact backend
app.use(
  cors({
    origin: "http://localhost:5000",
    credentials: true,
  })
);

// serve uploads from src/uploads
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// mount routes (v2 routes are mounted here so they are registered before server starts)
app.use("/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/portfolio", portfolioRoutes);

// v2 routes (co-exist with v1 routes)
app.use("/api/portfolio", portfolioRoutesV2);
app.use("/api/user", userRoutesV2);

// simple health check
app.get("/", (req, res) => {
  res.send("StudentPort API is running 🚀");
});

export default app;
