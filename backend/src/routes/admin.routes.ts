import { Router } from "express";

import * as adminController from "../controllers/admin.controller";

import {
  authenticate,
} from "../middleware/auth.middleware";

import {
  requirePlatformAdmin,
} from "../middleware/rbac.middleware";

const router = Router();

// Every administration endpoint requires
// authentication and platform administrator access.

router.use(authenticate);

router.use(requirePlatformAdmin);

router.get(
  "/stats",
  adminController.getStats
);

router.get(
  "/users",
  adminController.getUsers
);

router.get(
  "/organizations",
  adminController.getOrganizations
);

export default router;