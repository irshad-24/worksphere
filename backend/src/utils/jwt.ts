import "dotenv/config";
import jwt, { JwtPayload } from "jsonwebtoken";
import { randomUUID, createHash } from "crypto";
import { ApiError } from "./api-error";

function getSecret(name: string): string {
  const secret = process.env[name];

  if (!secret || secret.length < 32) {
    throw new Error(`Missing or weak secret: ${name}`);
  }

  return secret;
}

const ACCESS_SECRET = getSecret("JWT_ACCESS_SECRET");
const REFRESH_SECRET = getSecret("JWT_REFRESH_SECRET");

export function generateAccessToken(userId: string) {
  return jwt.sign(
    { sub: userId, type: "access" },
    ACCESS_SECRET,
    {
      algorithm: "HS256",
      expiresIn: "15m",
    }
  );
}

export function generateRefreshToken(userId: string) {
  return jwt.sign(
    { sub: userId, type: "refresh" },
    REFRESH_SECRET,
    {
      algorithm: "HS256",
      expiresIn: "7d",
      jwtid: randomUUID(),
    }
  );
}

function verifyToken(
  token: string,
  secret: string,
  type: string
): JwtPayload & { sub: string } {
  try {
    const payload = jwt.verify(token, secret, {
      algorithms: ["HS256"],
    });

    if (
      typeof payload === "string" ||
      typeof payload.sub !== "string" ||
      payload.type !== type
    ) {
      throw new Error("Invalid token");
    }

    return payload as JwtPayload & { sub: string };
  } catch {
    throw new ApiError(401, "Invalid or expired token");
  }
}

export function verifyAccessToken(token: string) {
  return verifyToken(token, ACCESS_SECRET, "access");
}

export function verifyRefreshToken(token: string) {
  return verifyToken(token, REFRESH_SECRET, "refresh");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}