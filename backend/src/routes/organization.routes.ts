import { Router } from "express";

import * as controller from "../controllers/organization.controller";

import { authenticate } from "../middleware/auth.middleware";

import {
  requireOrganization,
  requireRole,
} from "../middleware/rbac.middleware";

const router = Router();

router.use(authenticate);

router.post("/", controller.create);

router.get("/", controller.list);

router.get(
  "/:organizationId",
  requireOrganization,
  controller.getById
);

router.patch(
  "/:organizationId",
  requireOrganization,
  requireRole("OWNER"),
  controller.update
);

router.get(
  "/:organizationId/members",
  requireOrganization,
  controller.members
);

export default router;