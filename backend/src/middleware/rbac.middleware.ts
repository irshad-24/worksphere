import { Request, Response, NextFunction } from "express";
import { Role, Membership } from "@prisma/client";
import prisma from "../config/prisma";
import { ApiError } from "../utils/api-error";

declare global {
  namespace Express {
    interface Request {
      organizationId?: string;
      membership?: Membership;
    }
  }
}

export async function requireOrganization(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.userId) {
      throw new ApiError(401, "Authentication required");
    }

    const organizationId = req.params.organizationId;

    if (
      typeof organizationId !== "string" ||
      !organizationId
    ) {
      throw new ApiError(400, "Organization ID required");
    }

    const membership = await prisma.membership.findUnique({
      where: {
        userId_organizationId: {
          userId: req.userId,
          organizationId,
        },
      },
    });

    if (!membership) {
      throw new ApiError(
        403,
        "You do not have access to this organization"
      );
    }

    req.organizationId = organizationId;
    req.membership = membership;

    next();
  } catch (error) {
    next(error);
  }
}

export function requireRole(...allowedRoles: Role[]) {
  return (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    if (!req.membership) {
      return next(
        new ApiError(403, "Organization access required")
      );
    }

    if (!allowedRoles.includes(req.membership.role)) {
      return next(
        new ApiError(403, "Insufficient permissions")
      );
    }

    next();
  };
}

export async function requirePlatformAdmin(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.userId) {
      throw new ApiError(401, "Authentication required");
    }

    const user = await prisma.user.findUnique({
      where: { id: req.userId },
    });

    if (
      !user ||
      !user.isActive ||
      user.platformRole !== "PLATFORM_ADMIN"
    ) {
      throw new ApiError(403, "Platform admin access required");
    }

    next();
  } catch (error) {
    next(error);
  }
}