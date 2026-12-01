import type {
  Request,
  Response,
  NextFunction,
} from "express";

import * as adminService from "../services/admin.service";

import {
  paginationSchema,
} from "../validators/admin.validator";

export async function getStats(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const stats =
      await adminService.getPlatformStats();

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
}

export async function getUsers(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { page, limit } =
      paginationSchema.parse(req.query);

    const users =
      await adminService.getPlatformUsers(
        page,
        limit
      );

    res.status(200).json({
      success: true,
      data: users,
    });
  } catch (error) {
    next(error);
  }
}

export async function getOrganizations(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { page, limit } =
      paginationSchema.parse(req.query);

    const organizations =
      await adminService.getPlatformOrganizations(
        page,
        limit
      );

    res.status(200).json({
      success: true,
      data: organizations,
    });
  } catch (error) {
    next(error);
  }
}