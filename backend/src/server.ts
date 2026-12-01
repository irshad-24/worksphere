import "dotenv/config";

import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";

import authRoutes from "./routes/auth.routes";

import organizationRoutes from "./routes/organization.routes";

import projectRoutes from "./routes/project.routes";

import taskRoutes from "./routes/task.routes";

import adminRoutes from "./routes/admin.routes";

import {
  errorHandler,
} from "./middleware/error.middleware";

const app = express();

const PORT = process.env.PORT || 5000;

// Security middleware

app.use(helmet());

app.use(
  cors({
    origin:
      process.env.FRONTEND_URL ||
      "http://localhost:3000",

    credentials: true,
  })
);

// Request middleware

app.use(
  express.json({
    limit: "1mb",
  })
);

app.use(cookieParser());

app.use(morgan("dev"));

// Root endpoint

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to WorkSphere API",
    version: "1.0.0",
  });
});

// Health endpoint

app.get("/api/v1/health", (req, res) => {
  res.status(200).json({
    success: true,
    status: "healthy",
    service: "worksphere-api",
    timestamp: new Date().toISOString(),
  });
});

// Authentication routes

app.use(
  "/api/v1/auth",
  authRoutes
);

// Organization routes

app.use(
  "/api/v1/organizations",
  organizationRoutes
);

// Project routes

app.use(
  "/api/v1/organizations",
  projectRoutes
);

// Task routes

app.use(
  "/api/v1/organizations",
  taskRoutes
);

// Platform administration routes

app.use(
  "/api/v1/admin",
  adminRoutes
);

// Unknown route handler

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Global error handler

app.use(errorHandler);

// Start server

app.listen(PORT, () => {
  console.log(
    `WorkSphere API running on port ${PORT}`
  );
});

export default app;