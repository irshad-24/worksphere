import prisma from "../config/prisma";
import { Prisma } from "@prisma/client";
import { ApiError } from "../utils/api-error";

import {
  CreateOrganizationInput,
  UpdateOrganizationInput,
} from "../validators/organization.validator";

export async function createOrganization(
  userId: string,
  input: CreateOrganizationInput
) {
  try {
    return await prisma.organization.create({
      data: {
        name: input.name,
        slug: input.slug,

        memberships: {
          create: {
            userId,
            role: "OWNER",
          },
        },
      },

      include: {
        memberships: true,
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new ApiError(409, "Organization slug already exists");
    }

    throw error;
  }
}

export async function getOrganizations(userId: string) {
  return prisma.membership.findMany({
    where: { userId },

    include: {
      organization: true,
    },

    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getOrganization(
  organizationId: string
) {
  const organization = await prisma.organization.findUnique({
    where: { id: organizationId },

    include: {
      _count: {
        select: {
          memberships: true,
          projects: true,
          teams: true,
        },
      },
    },
  });

  if (!organization) {
    throw new ApiError(404, "Organization not found");
  }

  return organization;
}

export async function updateOrganization(
  organizationId: string,
  input: UpdateOrganizationInput
) {
  return prisma.organization.update({
    where: { id: organizationId },
    data: {
      name: input.name,
    },
  });
}

export async function getMembers(
  organizationId: string
) {
  return prisma.membership.findMany({
    where: { organizationId },

    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          isActive: true,
        },
      },
    },
  });
}