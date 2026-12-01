import prisma from "../config/prisma";

export async function getPlatformStats() {
  const [
    totalUsers,
    activeUsers,
    totalOrganizations,
    totalProjects,
    activeProjects,
    totalTasks,
    completedTasks,
    totalMemberships,
    totalPlatformAdmins,
  ] = await prisma.$transaction([
    prisma.user.count(),

    prisma.user.count({
      where: {
        isActive: true,
      },
    }),

    prisma.organization.count(),

    prisma.project.count(),

    prisma.project.count({
      where: {
        status: "ACTIVE",
      },
    }),

    prisma.task.count(),

    prisma.task.count({
      where: {
        status: "COMPLETED",
      },
    }),

    prisma.membership.count(),

    prisma.user.count({
      where: {
        platformRole: "PLATFORM_ADMIN",
      },
    }),
  ]);

  return {
    totalUsers,
    activeUsers,

    inactiveUsers:
      totalUsers - activeUsers,

    totalOrganizations,
    totalProjects,
    activeProjects,
    totalTasks,
    completedTasks,

    pendingTasks:
      totalTasks - completedTasks,

    totalMemberships,
    totalPlatformAdmins,

    taskCompletionPercentage:
      totalTasks > 0
        ? Math.round(
            (completedTasks / totalTasks) * 100
          )
        : 0,
  };
}

export async function getPlatformUsers(
  page: number,
  limit: number
) {
  const [users, total] =
    await prisma.$transaction([
      prisma.user.findMany({
        skip: (page - 1) * limit,

        take: limit,

        orderBy: [
          { createdAt: "desc" },
          { id: "desc" },
        ],

        select: {
          id: true,
          name: true,
          email: true,
          platformRole: true,
          isActive: true,
          createdAt: true,

          _count: {
            select: {
              memberships: true,
            },
          },
        },
      }),

      prisma.user.count(),
    ]);

  return {
    items: users,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function getPlatformOrganizations(
  page: number,
  limit: number
) {
  const [organizations, total] =
    await prisma.$transaction([
      prisma.organization.findMany({
        skip: (page - 1) * limit,

        take: limit,

        orderBy: [
          { createdAt: "desc" },
          { id: "desc" },
        ],

        select: {
          id: true,
          name: true,
          slug: true,
          createdAt: true,
          updatedAt: true,

          _count: {
            select: {
              memberships: true,
              projects: true,
              teams: true,
            },
          },
        },
      }),

      prisma.organization.count(),
    ]);

  return {
    items: organizations,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}