
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import path from "node:path";
import { fileURLToPath } from "node:url";

import ttsRoutes from "./routes/ttsRoutes.js";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;

const currentFile = fileURLToPath(import.meta.url);
const currentDirectory = path.dirname(currentFile);

// Security configuration
app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: "cross-origin",
    },
  })
);

// Allow frontend requests
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
  })
);

// Parse JSON requests
app.use(express.json({ limit: "20kb" }));

// Serve generated MP3 files
app.use(
  "/audio",
  express.static(path.join(currentDirectory, "audio"), {
    setHeaders: (res) => {
      res.setHeader("Content-Type", "audio/mpeg");
      res.setHeader("Accept-Ranges", "bytes");
    },
  })
);

// API rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

app.use("/api", apiLimiter);

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Text-to-Speech API is running",
    status: "healthy",
  });
});

// TTS routes
app.use("/api", ttsRoutes);

// Root route
app.get("/", (req, res) => {
  res.send("Welcome to the Text-to-Speech Backend!");
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error("SERVER ERROR:", err);

  if (res.headersSent) {
    return next(err);
  }

  const status = err.statusCode || err.status || 500;

  res.status(status).json({
    success: false,
    message:
      status >= 500
        ? "Speech service or server error."
        : err.message,
  });
});

// Start server
const server = app.listen(PORT, "127.0.0.1", () => {
  console.log("----------------------------------");
  console.log(`VocalFlow API running on port ${PORT}`);
  console.log(`Health: http://127.0.0.1:${PORT}/api/health`);
  console.log(`Audio: http://127.0.0.1:${PORT}/audio/`);
  console.log("----------------------------------");
});

server.on("error", (error) => {
  console.error("HTTP SERVER ERROR:", error);
});

process.on("unhandledRejection", (error) => {
  console.error("UNHANDLED REJECTION:", error);
});

process.on("uncaughtException", (error) => {
  console.error("UNCAUGHT EXCEPTION:", error);
});
