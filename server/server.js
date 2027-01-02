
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
const HOST = "0.0.0.0";

const currentFile = fileURLToPath(import.meta.url);
const currentDirectory = path.dirname(currentFile);

const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "https://vocalflow-text-to-speech.vercel.app",
  process.env.CLIENT_ORIGIN,
].filter(Boolean);

app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: "cross-origin",
    },
  })
);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(null, false);
    },
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
  })
);

app.use(express.json({ limit: "20kb" }));

app.use(
  "/audio",
  express.static(path.join(currentDirectory, "audio"), {
    setHeaders: (res) => {
      res.setHeader("Content-Type", "audio/mpeg");
      res.setHeader("Accept-Ranges", "bytes");
    },
  })
);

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

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Text-to-Speech API is running",
    status: "healthy",
  });
});

app.use("/api", ttsRoutes);

app.get("/", (req, res) => {
  res.send("Welcome to the Text-to-Speech Backend!");
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
  });
});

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

const server = app.listen(PORT, HOST, () => {
  console.log("----------------------------------");
  console.log(`VocalFlow API running on ${HOST}:${PORT}`);
  console.log(`Health: http://localhost:${PORT}/api/health`);
  console.log(`Audio: http://localhost:${PORT}/audio/`);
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
