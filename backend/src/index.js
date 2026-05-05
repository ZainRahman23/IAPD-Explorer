import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import rateLimit from "express-rate-limit";
import { firmRoutes } from "./routes/firms.js";
import { individualRoutes } from "./routes/individuals.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
app.use(express.json());

app.use("/api", rateLimit({
  windowMs: 60_000,
  max: 60,
  message: { error: "Too many requests, please try again shortly." },
}));

app.use("/api/firms", firmRoutes);
app.use("/api/individuals", individualRoutes);
app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
