# WorkSphere — Assessment 01 Demonstration Guide

## Preparation

- Start PostgreSQL and Redis containers.
- Start the Express backend.
- Start the Next.js frontend.
- Ensure demonstration accounts are available.
- Disable E2E testing mode.
- Open http://localhost:3000.

## Demonstration Sequence

### 1. Introduction

Introduce WorkSphere as a multi-tenant project management and workflow automation platform.

Explain the Next.js, Express.js, PostgreSQL and TypeScript technology stack.

### 2. Authentication

Demonstrate registration, login, form validation and protected pages.

### 3. Organization Management

Show organization creation, organization switching and member information.

### 4. Project Management

Create a project, edit its details and demonstrate project filtering.

### 5. Task Management

Create a task, assign it to a member, select its priority and update its workflow status.

Demonstrate the Kanban board and task completion progress.

### 6. Role-Based Access

Show the owner, manager, member, auditor and platform administrator dashboards.

Explain how backend authorization prevents unauthorized operations.

### 7. Concurrency Protection

Explain task versioning and demonstrate the HTTP 409 conflict handling using existing test evidence.

### 8. Responsive Design

Use browser developer tools to demonstrate mobile navigation and responsive layouts.

### 9. Automated Testing

Show the Vitest and Playwright reports.

- 253 Vitest tests passed.
- 66 Playwright tests passed.
- 319 total automated tests passed.
- Frontend and backend builds passed.
- Dependency audits reported zero vulnerabilities.

### 10. Conclusion

Summarize the implemented features and explain that Assessment 01 provides the foundation for subsequent WorkSphere assessments.

## Recommended Recording Duration

Approximately 5–8 minutes.

## Recording Precautions

Do not display passwords, authentication tokens, environment secrets or sensitive database information.