# Assessment 01 — Frontend Application Development

## WorkSphere — Multi-Tenant Project Management & Workflow Automation Platform

**Developer:** Shaikh Irshad  
**Assessment:** 01 — Frontend Application Development  
**Status:** Implementation and automated testing completed

---

## 1. Objective

Develop a responsive, secure and maintainable frontend application using Next.js App Router, with role-specific dashboards, reusable components, accessible navigation, validated forms and protected application routes.

The frontend integrates with an Express.js REST API and PostgreSQL database to enforce business rules, authentication, authorization and tenant isolation.

## 2. Technology Stack

| Technology | Purpose |
|---|---|
| Next.js 16.4.6 | Frontend framework and App Router |
| React | Component-based user interface |
| TypeScript | Static type safety |
| Tailwind CSS | Responsive styling |
| shadcn/ui | Reusable UI components |
| TanStack Query | Server state and cache management |
| Zustand | Authentication and organization state |
| Axios | REST API communication |
| React Hook Form | Form state management |
| Zod | Input validation |
| Lucide React | Application icons |
| Sonner | User notifications |
| Vitest | Unit and component testing |
| React Testing Library | Component interaction testing |
| Playwright | Browser and API integration testing |
| Express.js | Backend REST API |
| PostgreSQL | Persistent data storage |
| Prisma ORM | Database access |
| Docker Compose | Local infrastructure |

## 3. Implemented Features

### 3.1 Authentication

- User registration and login.
- JWT-based access token authentication.
- HTTP-only refresh token cookies.
- Refresh token rotation.
- Session restoration.
- Logout and client-side session cleanup.
- Protected application routes.
- Guest-only authentication pages.
- Safe authentication error messages.

### 3.2 Role-Based Access Control

The application supports five roles:

| Role | Responsibilities |
|---|---|
| Platform Administrator | Platform-wide statistics, user and organization visibility |
| Organization Owner | Organization management, project management and task management |
| Project Manager | Project and task management within the organization |
| Team Member | Workspace visibility and status updates for assigned tasks |
| Auditor | Read-only workspace access |

Role-specific navigation and dashboard content are provided by the frontend. Actual authorization is enforced by the backend.

### 3.3 Organization Management

- Create organizations.
- View accessible organizations.
- Switch between organizations.
- Update organization information with owner permissions.
- View organization members and their roles.
- Display organization-specific workspace information.

### 3.4 Project Management

- Create projects.
- View organization-specific projects.
- Edit project information.
- Cancel projects with appropriate permissions.
- Filter projects by status.
- Search projects.
- Display project dates and task counts.
- Validate project date ranges.

### 3.5 Task Management

- Create, view, edit and delete tasks.
- Assign tasks to organization members.
- Set task priorities and due dates.
- Create subtasks.
- Filter tasks by priority and assignment.
- Search tasks.
- Display task completion progress.
- Restrict task operations according to user permissions.

The Kanban board supports four workflow stages:

- To Do
- In Progress
- In Review
- Completed

Task status changes are performed through authorized status controls.

### 3.6 Concurrent Task Updates

Optimistic concurrency control prevents silent overwrites when multiple users update the same task.

Each task contains a version number. Update requests include the expected version, and the backend atomically validates and increments that version.

When an outdated version is submitted:

1. The backend rejects the update with HTTP 409 Conflict.
2. The frontend displays a conflict notification.
3. Related cached queries are invalidated.
4. The user must review the latest task information before retrying.

Successful task updates also generate activity records.

### 3.7 Responsive User Interface

The application supports desktop, tablet and mobile viewport layouts.

Responsive features include:

- Desktop sidebar navigation.
- Mobile navigation drawer.
- Responsive dashboard cards.
- Responsive forms and Kanban layouts.
- Active navigation indicators.
- Keyboard-accessible navigation controls.
- Loading, empty and error states.
- Accessible form labels and validation messages.

### 3.8 Platform Administration

Platform administrators can access a dedicated administration dashboard containing:

- Total and active user counts.
- Organization counts.
- Project statistics.
- Task statistics.
- Task completion rates.
- Paginated user listings.
- Paginated organization listings.

Administrative endpoints are protected by backend platform-role authorization.

## 4. Frontend Architecture

The frontend uses a modular, feature-oriented architecture.

```text
frontend/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   ├── (dashboard)/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── forms/
│   │   ├── layout/
│   │   ├── shared/
│   │   └── ui/
│   ├── features/
│   │   ├── admin/
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── organizations/
│   │   ├── projects/
│   │   └── tasks/
│   ├── hooks/
│   ├── lib/
│   ├── providers/
│   ├── services/
│   ├── store/
│   ├── tests/
│   ├── types/
│   └── validators/
├── playwright.config.ts
├── vitest.config.ts
└── package.json
```

Server components are used for static layouts and application composition. Client components are used where browser state, interactive forms, authentication state and data fetching are required.

API communication, validation, state management and presentation logic are separated into dedicated modules.

## 5. Application Routes

| Route | Purpose | Access |
|---|---|---|
| `/` | Application entry point | Public |
| `/login` | User authentication | Guest |
| `/register` | User registration | Guest |
| `/dashboard` | Role-specific workspace dashboard | Authenticated |
| `/organizations` | Organization management | Authenticated |
| `/projects` | Project management | Authorized organization member |
| `/tasks` | Task management and Kanban board | Authorized organization member |
| `/admin` | Platform administration | Platform administrator |

Protected frontend routes improve the user experience. Backend authentication and authorization remain the authoritative security controls.

## 6. Security Implementation

The application implements the following security controls:

- JWT access token authentication.
- HTTP-only refresh token cookies.
- Refresh token rotation and revocation.
- Password hashing using bcrypt.
- Backend role-based access control.
- Organization membership verification.
- Tenant-scoped database queries.
- Input validation using Zod.
- Authentication endpoint rate limiting.
- Safe client-facing error messages.
- Optimistic concurrency control.
- Environment-based secret configuration.

Dependency audits reported zero known vulnerabilities at the time of final verification. This does not constitute a comprehensive security audit.

## 7. Setup and Execution

Detailed installation, environment configuration and execution instructions are available in [SETUP.md](SETUP.md).

The application runs locally using the following services:

| Service | Address |
|---|---|
| Next.js frontend | http://localhost:3000 |
| Express.js backend | http://localhost:5000 |
| REST API | http://localhost:5000/api/v1 |
| PostgreSQL | localhost:5433 |
| Redis | localhost:6379 |

Docker Compose provides PostgreSQL and Redis infrastructure. The frontend and backend run as separate application processes.

## 8. Automated Testing

The assessment includes unit, component, integration, browser and API-level tests.

### Final Test Results

| Test Framework | Tests Passed | Failed |
|---|---:|---:|
| Vitest | 253 | 0 |
| Playwright | 66 | 0 |
| **Total** | **319** | **0** |

### Playwright Test Distribution

| Test Category | Passed |
|---|---:|
| Smoke testing | 3 |
| Authentication | 8 |
| Organization management | 9 |
| Project management | 8 |
| Task management | 12 |
| Concurrent updates | 4 |
| RBAC and tenant isolation | 10 |
| Responsive navigation | 12 |
| **Total** | **66** |

### Vitest Coverage

| Metric | Coverage |
|---|---:|
| Statements | 39.92% |
| Branches | 40.03% |
| Functions | 35.02% |
| Lines | 40.37% |

Authentication feature components, validators and state management stores achieved 100% coverage across the reported metrics.

Playwright execution is not included in the Vitest coverage measurements.

Detailed testing instructions and evidence are available in [TESTING.md](TESTING.md).

## 9. Final Verification Results

| Verification | Result |
|---|---|
| Vitest automated tests | 253/253 passed |
| Playwright automated tests | 66/66 passed |
| Frontend TypeScript | Passed |
| Frontend ESLint | Passed |
| Next.js production build | Passed |
| Backend TypeScript build | Passed |
| Test