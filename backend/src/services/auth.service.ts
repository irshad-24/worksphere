import prisma from "../config/prisma";
import { Prisma } from "@prisma/client";

import {
  hashPassword,
  comparePassword,
} from "../utils/password";

import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  hashToken,
} from "../utils/jwt";

import { ApiError } from "../utils/api-error";

import {
  RegisterInput,
  LoginInput,
} from "../validators/auth.validator";

const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  platformRole: true,
  isActive: true,
  createdAt: true,
} as const;

const REFRESH_DURATION = 7 * 24 * 60 * 60 * 1000;

// Generate and store session tokens
async function createSession(
  userId: string,
  db: Prisma.TransactionClient = prisma
) {
  const accessToken = generateAccessToken(userId);
  const refreshToken = generateRefreshToken(userId);

  await db.refreshToken.create({
    data: {
      userId,
      tokenHash: hashToken(refreshToken),
      expiresAt: new Date(Date.now() + REFRESH_DURATION),
    },
  });

  return { accessToken, refreshToken };
}

// Register
export async function register(input: RegisterInput) {
  const passwordHash = await hashPassword(input.password);

  try {
    return await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: input.name,
          email: input.email,
          passwordHash,
        },
        select: publicUserSelect,
      });

      const tokens = await createSession(user.id, tx);

      return { user, ...tokens };
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new ApiError(409, "Email already registered");
    }

    throw error;
  }
}

// Login
export async function login(input: LoginInput) {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
  });

  if (
    !user ||
    !user.isActive ||
    !(await comparePassword(input.password, user.passwordHash))
  ) {
    throw new ApiError(401, "Invalid email or password");
  }

  const tokens = await createSession(user.id);

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      platformRole: user.platformRole,
    },
    ...tokens,
  };
}

// Refresh token rotation
export async function refresh(token: string) {
  const payload = verifyRefreshToken(token);
  const tokenHash = hashToken(token);

  return prisma.$transaction(async (tx) => {
    const result = await tx.refreshToken.updateMany({
      where: {
        tokenHash,
        userId: payload.sub,
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
      data: {
        revokedAt: new Date(),
      },
    });

    if (result.count !== 1) {
      throw new ApiError(
        401,
        "Refresh token expired or revoked"
      );
    }

    const user = await tx.user.findUnique({
      where: { id: payload.sub },
      select: publicUserSelect,
    });

    if (!user || !user.isActive) {
      throw new ApiError(401, "Account unavailable");
    }

    const tokens = await createSession(user.id, tx);

    return { user, ...tokens };
  });
}

// Logout
export async function logout(token: string) {
  await prisma.refreshToken.updateMany({
    where: {
      tokenHash: hashToken(token),
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
    },
  });
}

// Current user
export async function getCurrentUser(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      ...publicUserSelect,
      memberships: {
        include: {
          organization: true,
        },
      },
    },
  });

  if (!user || !user.isActive) {
    throw new ApiError(401, "Account unavailable");
  }

  return user;
}