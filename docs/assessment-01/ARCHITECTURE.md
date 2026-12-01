# WorkSphere — System Architecture

## Architecture Overview

WorkSphere follows a modular, multi-tier architecture.

```mermaid
flowchart TD
    A[User Browser] --> B[Next.js Frontend]
    B --> C[Express REST API]
    C --> D[Authentication Middleware]
    D --> E[RBAC and Tenant Authorization]
    E --> F[Business Services]
    F --> G[Prisma ORM]
    G --> H[(PostgreSQL)]
```

Redis is available as infrastructure for future background processing.

## Frontend Architecture

- App Router: routing and application layouts.
- Features: authentication, organizations, projects, tasks and administration.
- Components: reusable UI and navigation.
- Services: REST API communication.
- Hooks: reusable data-fetching and mutation logic.
- Zustand: authentication and organization state.
- TanStack Query: server state and cache management.
- Zod: input validation.

## Authentication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant D as Database
    U->>F: Submit credentials
    F->>B: Login request
    B->>D: Verify user
    B-->>F: Access token and refresh cookie
    F->>B: Authenticated API request
    B-->>F: Authorized response
```

Access tokens are maintained in frontend memory. Refresh tokens are stored in HTTP-only cookies and rotated by the backend.

## Multi-Tenant Architecture

Each organization represents a separate tenant. Membership records connect users to organizations and define their permissions.

Organization, project and task operations are scoped using organization identifiers. Backend middleware verifies membership and permissions before allowing access.

## Role-Based Access Control

| Role | Access |
|---|---|
| Platform Administrator | Platform administration |
| Owner | Organization, project and task management |
| Manager | Project and task management |
| Member | Workspace access and assigned task status updates |
| Auditor | Read-only workspace access |

Frontend guards control navigation. Backend middleware enforces actual authorization.

## Concurrent Task Updates

```mermaid
flowchart TD
    A[Update request with task version] --> B{Version matches?}
    B -->|Yes| C[Atomic update]
    C --> D[Increment version]
    D --> E[Record activity]
    B -->|No| F[HTTP 409 Conflict]
    F --> G[Refresh and review task]
```

Task updates use optimistic concurrency control to prevent silent overwrites.

## Conclusion

The architecture separates presentation, business logic, authorization and persistence, providing a maintainable foundation for subsequent assessments.