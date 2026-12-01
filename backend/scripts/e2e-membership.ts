import "dotenv/config";

import { PrismaClient, Role } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  if (
    process.env.NODE_ENV !== "development" ||
    process.env.E2E_TESTING !== "true"
  ) {
    throw new Error(
      "E2E fixtures are restricted to local testing."
    );
  }

  const databaseURL = new URL(
    process.env.DATABASE_URL || ""
  );

  if (
    !["localhost", "127.0.0.1"].includes(
      databaseURL.hostname
    )
  ) {
    throw new Error(
      "E2E fixtures require a local database."
    );
  }

  const [userId, organizationId, roleInput] =
    process.argv.slice(2);

  const allowedRoles = [
    "MANAGER",
    "MEMBER",
    "AUDITOR",
  ];

  if (
    !userId ||
    !organizationId ||
    !allowedRoles.includes(roleInput)
  ) {
    throw new Error("Invalid fixture arguments.");
  }

  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
  });

  const organization =
    await prisma.organization.findUniqueOrThrow({
      where: { id: organizationId },
    });

  if (
    !user.email.startsWith("e2e-") ||
    !user.email.endsWith("@example.com") ||
    !organization.slug.startsWith("e2e-org-")
  ) {
    throw new Error(
      "Fixtures can only modify E2E test records."
    );
  }

  const membership = await prisma.membership.upsert({
    where: {
      userId_organizationId: {
        userId,
        organizationId,
      },
    },

    update: {
      role: roleInput as Role,
    },

    create: {
      userId,
      organizationId,
      role: roleInput as Role,
    },
  });

  console.log(JSON.stringify(membership));
}

main()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });