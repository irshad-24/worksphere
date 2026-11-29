import { Request, Response, NextFunction } from "express";

import * as organizationService from "../services/organization.service";

import {
  createOrganizationSchema,
  updateOrganizationSchema,
} from "../validators/organization.validator";

export async function create(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const input = createOrganizationSchema.parse(req.body);

    const data = await organizationService.createOrganization(
      req.userId!,
      input
    );

    res.status(201).json({
      success: true,
      message: "Organization created successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function list(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await organizationService.getOrganizations(
      req.userId!
    );

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function getById(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await organizationService.getOrganization(
      req.organizationId!
    );

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function update(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const input = updateOrganizationSchema.parse(req.body);

    const data = await organizationService.updateOrganization(
      req.organizationId!,
      input
    );

    res.json({
      success: true,
      message: "Organization updated",
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function members(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await organizationService.getMembers(
      req.organizationId!
    );

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}