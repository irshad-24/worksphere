import { Router } from "express";

import * as controller from "../controllers/task.controller";

import { authenticate } from "../middleware/auth.middleware";

import {
  requireOrganization,
  requireRole,
} from "../middleware/rbac.middleware";

const router = Router();

const base = "/:organizationId/projects/:projectId/tasks";

router.post(
  base,
  authenticate,
  requireOrganization,
  requireRole("OWNER", "MANAGER"),
  controller.create
);

router.get(
  base,
  authenticate,
  requireOrganization,
  controller.list
);

router.get(
  `${base}/:taskId`,
  authenticate,
  requireOrganization,
  controller.getById
);

router.patch(
  `${base}/:taskId`,
  authenticate,
  requireOrganization,
  requireRole("OWNER", "MANAGER", "MEMBER"),
  controller.update
);

router.delete(
  `${base}/:taskId`,
  authenticate,
  requireOrganization,
  requireRole("OWNER", "MANAGER"),
  controller.remove
);

export default router;