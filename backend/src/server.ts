import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";

import authRoutes from "./routes/auth.routes";
import { errorHandler } from "./middleware/error.middleware";

import organizationRoutes from "./routes/organization.routes";

import projectRoutes from "./routes/project.routes";

import taskRoutes from "./routes/task.routes";

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(helmet());

app.use(
  cors({
    origin:
      process.env.FRONTEND_URL ||
      "http://localhost:3000",
    credentials: true,
  })
);

app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use(morgan("dev"));

// Root endpoint
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to WorkSphere API",
    version: "1.0.0",
  });
});

// Health endpoint
app.get("/api/v1/health", (req, res) => {
  res.status(200).json({
    status: "healthy",
    service: "WorkSphere API",
    timestamp: new Date().toISOString(),
  });
});

// Authentication routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/organizations", organizationRoutes);
app.use("/api/v1/organizations", projectRoutes);
app.use("/api/v1/organizations", taskRoutes);


// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Global error handler
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`WorkSphere API running on port ${PORT}`);
});