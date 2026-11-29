import { Request, Response, NextFunction } from "express";

import * as projectService from "../services/project.service";

import {
  createProjectSchema,
  updateProjectSchema,
} from "../validators/project.validator";

export async function create(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const input = createProjectSchema.parse(req.body);

    const data = await projectService.createProject(
      req.organizationId!,
      input
    );

    res.status(201).json({
      success: true,
      message: "Project created successfully",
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
    const data = await projectService.getProjects(
      req.organizationId!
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
    const data = await projectService.getProject(
      req.organizationId!,
      String(req.params.projectId)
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
    const input = updateProjectSchema.parse(req.body);

    const data = await projectService.updateProject(
      req.organizationId!,
      String(req.params.projectId),
      input
    );

    res.json({
      success: true,
      message: "Project updated successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function remove(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await projectService.deleteProject(
      req.organizationId!,
      String(req.params.projectId)
    );

    res.json({
      success: true,
      message: "Project cancelled successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
}