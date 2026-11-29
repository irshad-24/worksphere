import { Router } from "express";

import * as controller from "../controllers/project.controller";

import { authenticate } from "../middleware/auth.middleware";

import {
  requireOrganization,
  requireRole,
} from "../middleware/rbac.middleware";

const router = Router();

router.post(
  "/:organizationId/projects",
  authenticate,
  requireOrganization,
  requireRole("OWNER", "MANAGER"),
  controller.create
);

router.get(
  "/:organizationId/projects",
  authenticate,
  requireOrganization,
  controller.list
);

router.get(
  "/:organizationId/projects/:projectId",
  authenticate,
  requireOrganization,
  controller.getById
);

router.patch(
  "/:organizationId/projects/:projectId",
  authenticate,
  requireOrganization,
  requireRole("OWNER", "MANAGER"),
  controller.update
);

router.delete(
  "/:organizationId/projects/:projectId",
  authenticate,
  requireOrganization,
  requireRole("OWNER"),
  controller.remove
);

export default router;