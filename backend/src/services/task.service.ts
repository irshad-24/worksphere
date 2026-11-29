import prisma from "../config/prisma";
import { ApiError } from "../utils/api-error";
import { Membership } from "@prisma/client";

import {
  CreateTaskInput,
  UpdateTaskInput,
} from "../validators/task.validator";

async function ensureProject(
  organizationId: string,
  projectId: string
) {
  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      organizationId,
    },
  });

  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  return project;
}

async function validateAssignee(
  organizationId: string,
  assigneeId: string
) {
  const member = await prisma.membership.findFirst({
    where: {
      id: assigneeId,
      organizationId,
      user: { isActive: true },
    },
  });

  if (!member) {
    throw new ApiError(
      400,
      "Assignee must be an active organization member"
    );
  }
}

export async function createTask(
  organizationId: string,
  projectId: string,
  actorId: string,
  input: CreateTaskInput
) {
  await ensureProject(organizationId, projectId);

  if (input.assigneeId) {
    await validateAssignee(
      organizationId,
      input.assigneeId
    );
  }

  if (input.parentTaskId) {
    await getTask(
      organizationId,
      projectId,
      input.parentTaskId
    );
  }

  if (input.milestoneId) {
    const milestone = await prisma.milestone.findFirst({
      where: {
        id: input.milestoneId,
        organizationId,
        projectId,
      },
    });

    if (!milestone) {
      throw new ApiError(400, "Invalid milestone");
    }
  }

  return prisma.$transaction(async (tx) => {
    const task = await tx.task.create({
      data: {
        organizationId,
        projectId,
        ...input,
        completedAt:
          input.status === "COMPLETED"
            ? new Date()
            : null,
      },
    });

    await tx.activityLog.create({
      data: {
        organizationId,
        actorId,
        action: "TASK_CREATED",
        entityType: "TASK",
        entityId: task.id,
        metadata: {
          title: task.title,
        },
      },
    });

    return task;
  });
}

export async function getTasks(
  organizationId: string,
  projectId: string
) {
  await ensureProject(organizationId, projectId);

  return prisma.task.findMany({
    where: {
      organizationId,
      projectId,
    },

    include: {
      assignee: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      },

      _count: {
        select: {
          subtasks: true,
          comments: true,
        },
      },
    },

    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getTask(
  organizationId: string,
  projectId: string,
  taskId: string
) {
  const task = await prisma.task.findFirst({
    where: {
      id: taskId,
      organizationId,
      projectId,
    },
  });

  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  return task;
}

export async function updateTask(
  organizationId: string,
  projectId: string,
  taskId: string,
  membership: Membership,
  input: UpdateTaskInput
) {
  const task = await getTask(
    organizationId,
    projectId,
    taskId
  );

  const { version, ...changes } = input;

  if (membership.role === "AUDITOR") {
    throw new ApiError(403, "Read-only access");
  }

  if (membership.role === "MEMBER") {
    if (task.assigneeId !== membership.id) {
      throw new ApiError(
        403,
        "You can only update assigned tasks"
      );
    }

    if (
      Object.keys(changes).some(
        (key) => key !== "status"
      )
    ) {
      throw new ApiError(
        403,
        "Members can only update task status"
      );
    }
  }

  if (changes.assigneeId) {
    await validateAssignee(
      organizationId,
      changes.assigneeId
    );
  }

  return prisma.$transaction(async (tx) => {
    const result = await tx.task.updateMany({
      where: {
        id: taskId,
        organizationId,
        projectId,
        version,
        ...(membership.role === "MEMBER"
          ? { assigneeId: membership.id }
          : {}),
      },

      data: {
        ...changes,

        ...(changes.status !== undefined
          ? {
              completedAt:
                changes.status === "COMPLETED"
                  ? task.completedAt ?? new Date()
                  : null,
            }
          : {}),

        version: {
          increment: 1,
        },
      },
    });

    if (result.count !== 1) {
      throw new ApiError(
        409,
        "Task was modified. Refresh and try again."
      );
    }

    const updatedTask = await tx.task.findFirstOrThrow({
      where: {
        id: taskId,
        organizationId,
        projectId,
      },
    });

    await tx.activityLog.create({
      data: {
        organizationId,
        actorId: membership.id,
        action: "TASK_UPDATED",
        entityType: "TASK",
        entityId: taskId,
        metadata: {
          previousVersion: version,
          newVersion: updatedTask.version,
          changedFields: Object.keys(changes),
          previousStatus: task.status,
          newStatus: updatedTask.status,
        },
      },
    });

    return updatedTask;
  });
}

export async function deleteTask(
  organizationId: string,
  projectId: string,
  taskId: string,
  actorId: string
) {
  return prisma.$transaction(async (tx) => {
    const task = await tx.task.findFirst({
      where: {
        id: taskId,
        organizationId,
        projectId,
      },
      include: {
        _count: {
          select: {
            subtasks: true,
            comments: true,
          },
        },
      },
    });

    if (!task) {
      throw new ApiError(404, "Task not found");
    }

    if (task._count.subtasks || task._count.comments) {
      throw new ApiError(
        409,
        "Cannot delete a task containing subtasks or comments"
      );
    }

    await tx.task.delete({
      where: {
        id_organizationId: {
          id: taskId,
          organizationId,
        },
      },
    });

    await tx.activityLog.create({
      data: {
        organizationId,
        actorId,
        action: "TASK_DELETED",
        entityType: "TASK",
        entityId: taskId,
        metadata: {
          title: task.title,
        },
      },
    });

    return task;
  });
}