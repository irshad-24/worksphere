import prisma from "../config/prisma";
import { ApiError } from "../utils/api-error";

import {
  CreateProjectInput,
  UpdateProjectInput,
} from "../validators/project.validator";

export async function createProject(
  organizationId: string,
  input: CreateProjectInput
) {
  return prisma.project.create({
    data: {
      organizationId,
      ...input,
    },
  });
}

export async function getProjects(
  organizationId: string
) {
  return prisma.project.findMany({
    where: { organizationId },

    include: {
      _count: {
        select: {
          tasks: true,
          milestones: true,
        },
      },
    },

    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getProject(
  organizationId: string,
  projectId: string
) {
  const project = await prisma.project.findUnique({
    where: {
      id_organizationId: {
        id: projectId,
        organizationId,
      },
    },

    include: {
      _count: {
        select: {
          tasks: true,
          milestones: true,
        },
      },
    },
  });

  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  return project;
}

export async function updateProject(
  organizationId: string,
  projectId: string,
  input: UpdateProjectInput
) {
  const project = await getProject(
    organizationId,
    projectId
  );

  const startDate = input.startDate ?? project.startDate;
  const endDate = input.endDate ?? project.endDate;

  if (startDate && endDate && endDate < startDate) {
    throw new ApiError(
      400,
      "End date must be after start date"
    );
  }

  return prisma.project.update({
    where: {
      id_organizationId: {
        id: projectId,
        organizationId,
      },
    },
    data: input,
  });
}

export async function deleteProject(
  organizationId: string,
  projectId: string
) {
  await getProject(organizationId, projectId);

  return prisma.project.update({
    where: {
      id_organizationId: {
        id: projectId,
        organizationId,
      },
    },
    data: {
      status: "CANCELLED",
    },
  });
}