import type {
  PlatformRole,
} from "@/types";

export interface PlatformStats {
  totalUsers: number;

  activeUsers: number;

  inactiveUsers: number;

  totalOrganizations: number;

  totalProjects: number;

  activeProjects: number;

  totalTasks: number;

  completedTasks: number;

  pendingTasks: number;

  totalMemberships: number;

  totalPlatformAdmins: number;

  taskCompletionPercentage: number;
}

export interface AdminUser {
  id: string;

  name: string;

  email: string;

  platformRole: PlatformRole;

  isActive: boolean;

  createdAt: string;

  _count: {
    memberships: number;
  };
}

export interface AdminOrganization {
  id: string;

  name: string;

  slug: string;

  createdAt: string;

  updatedAt: string;

  _count: {
    memberships: number;

    projects: number;

    teams: number;
  };
}

export interface PaginatedResponse<T> {
  items: T[];

  total: number;

  page: number;

  limit: number;

  totalPages: number;
}