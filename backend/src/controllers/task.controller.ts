import {
  Request,
  Response,
  NextFunction,
} from "express";

import * as taskService from "../services/task.service";

import {
  createTaskSchema,
  updateTaskSchema,
} from "../validators/task.validator";

export async function create(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const input = createTaskSchema.parse(req.body);

    const data = await taskService.createTask(
      req.organizationId!,
      String(req.params.projectId),
      req.membership!.id,
      input
    );

    res.status(201).json({
      success: true,
      message: "Task created successfully",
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
    const data = await taskService.getTasks(
      req.organizationId!,
      String(req.params.projectId)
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
    const data = await taskService.getTask(
      req.organizationId!,
      String(req.params.projectId),
      String(req.params.taskId)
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
    const input = updateTaskSchema.parse(req.body);

    const data = await taskService.updateTask(
      req.organizationId!,
      String(req.params.projectId),
      String(req.params.taskId),
      req.membership!,
      input
    );

    res.json({
      success: true,
      message: "Task updated successfully",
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
    await taskService.deleteTask(
      req.organizationId!,
      String(req.params.projectId),
      String(req.params.taskId),
      req.membership!.id
    );

    res.json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    next(error);
  }
}