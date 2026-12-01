# WorkSphere — Installation and Setup Guide

## 1. Introduction

This document provides instructions for installing, configuring, running and testing the WorkSphere application locally.

WorkSphere uses a Next.js frontend, Express.js backend, PostgreSQL database and Redis infrastructure.

## 2. Prerequisites

Install the following software before proceeding.

| Software | Tested Version |
|---|---|
| Node.js | 24.18.1 |
| npm | 11.16.0 |
| Git | 2.55.0 |
| Docker | 29.9.2 |
| Docker Compose | 5.6.1 |
| PostgreSQL | 16 |
| Redis | 7 |
| Prisma | 6.19.3 |
| Next.js | 16.4.6 |

PostgreSQL and Redis are provided through Docker containers and do not require separate local installations.

Verify the installed tools:

```powershell
node --version
npm --version
git --version
docker --version
docker compose version
```

The commands in this guide are written for Windows PowerShell.

## 3. Clone the Repository

```powershell
git clone https://github.com/irshad-24/worksphere.git
cd worksphere
```

Open the project in Visual Studio Code:

```powershell
code .
```

## 4. Project Structure

```text
worksphere/
├── backend/
├── frontend/
├── docs/
│   └── assessment-01/
├── docker-compose.yml
└── .gitignore
```

The frontend and backend are maintained as separate applications within the same repository.

## 5. Start Database Infrastructure

Ensure Docker Desktop is running.

From the project root:

```powershell
docker compose up -d
```

Verify container status:

```powershell
docker compose ps
```

Expected containers:

| Container | Host Port |
|---|---:|
| worksphere-postgres | 5433 |
| worksphere-redis | 6379 |

Both containers should become healthy before continuing.

### Verify PostgreSQL

```powershell
docker exec worksphere-postgres psql -U worksphere -d worksphere_db -c "SELECT version();"
```

### Verify Redis

```powershell
docker exec worksphere-redis redis-cli ping
```

Expected Redis response:

```text
PONG
```

PostgreSQL uses host port 5433 to avoid conflicts with existing PostgreSQL installations using port 5432.

## 6. Backend Installation

Navigate to the backend directory:

```powershell
cd backend
npm ci
```

The package lock file ensures reproducible dependency installation.

### 6.1 Environment Configuration

Create the backend environment file:

```powershell
Copy-Item .env.example .env
```

Configure the following variables in `backend/.env`:

```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

DATABASE_URL="postgresql://worksphere:worksphere_dev_password@localhost:5433/worksphere_db?schema=public"

REDIS_URL="redis://localhost:6379"

JWT_ACCESS_SECRET=replace_with_generated_access_secret
JWT_REFRESH_SECRET=replace_with_generated_refresh_secret

JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

BCRYPT_SALT_ROUNDS=12
E2E_TESTING=false
```

The database credentials shown above are intended only for the local Docker development environment.

### 6.2 Generate JWT Secrets

Run the following command twice:

```powershell
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Use the first generated value for `JWT_ACCESS_SECRET` and the second for `JWT_REFRESH_SECRET`.

The secrets must be different.

Never commit actual environment files or authentication secrets to GitHub.

### 6.3 Generate Prisma Client

```powershell
npx prisma generate
```

If npm reports blocked dependency installation scripts, review the affected packages and approve only the trusted scripts required by Prisma or the build tooling.

### 6.4 Initialize the Database

Apply the committed database migrations:

```powershell
npx prisma migrate deploy
```

Validate the Prisma schema:

```powershell
npx prisma validate
```

Verify migration status:

```powershell
npx prisma migrate status
```

Expected result:

```text
Database schema is up to date!
```

### 6.5 Compile the Backend

```powershell
npm run build
```

The TypeScript compiler generates the backend production output.

### 6.6 Start the Backend

For development:

```powershell
npm run dev
```

Alternatively, run the compiled backend:

```powershell
npm run start
```

The backend is available at:

```text
http://localhost:5000
```

### 6.7 Verify Backend Health

Open the following URL in a browser:

```text
http://localhost:5000/api/v1/health
```

Alternatively, execute:

```powershell
Invoke-RestMethod http://localhost:5000/api/v1/health
```

The endpoint should return a successful health response.

## 7. Frontend Installation

Open a separate terminal from the project root:

```powershell
cd frontend
npm ci
```

### 7.1 Frontend Environment Configuration

Create the frontend environment file:

```powershell
Copy-Item .env.example .env.local
```

Configure:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
```

The frontend environment variable contains the public backend API address. Authentication secrets must never be placed in frontend environment variables.

### 7.2 Development Mode

```powershell
npm run dev
```

Open:

```text
http://localhost:3000
```

### 7.3 Production Build

Stop the development frontend before creating the production build.

```powershell
npm run build
```

Start the production frontend:

```powershell
npm run start
```

The production frontend is available at:

```text
http://localhost:3000
```

## 8. Initial Application Usage

After starting all services:

1. Open the frontend application.
2. Navigate to the registration page.
3. Create a new account.
4. Log in if required.
5. Navigate to Organizations.
6. Create a new organization.
7. The organization creator automatically receives the OWNER role.
8. Navigate to Projects.
9. Create a project.
10. Navigate to Tasks.
11. Select the project and create tasks.
12. Update task statuses using the Kanban board controls.

All organization, project and task data is stored in PostgreSQL.

## 9. Role Configuration for Local Demonstration

The application supports:

- Platform Administrator
- Organization Owner
- Project Manager
- Team Member
- Auditor

Organization owners are automatically created through the organization creation workflow.

For Assessment 01, additional demonstration roles can be provisioned directly in the local database because the complete invitation and membership management workflow is outside the current implementation scope.

### 9.1 Create Demonstration Users

Register separate accounts through the application using the following example email addresses:

| Role | Email |
|---|---|
| Platform Administrator | admin@worksphere.com |
| Organization Owner | owner@worksphere.com |
| Project Manager | manager@worksphere.com |
| Team Member | member@worksphere.com |
| Auditor | auditor@worksphere.com |

Choose secure passwords during registration.

No predefined passwords or production credentials are included in this repository.

Log in as the owner and create an organization with the slug:

```text
demo-organization
```

### 9.2 Open PostgreSQL Console

From the project root:

```powershell
docker exec -it worksphere-postgres psql -U worksphere -d worksphere_db
```

### 9.3 Configure Platform Administrator

Execute:

```sql
UPDATE "User"
SET "platformRole" = 'PLATFORM_ADMIN'
WHERE "email" = 'admin@worksphere.com';
```

### 9.4 Configure Project Manager

```sql
INSERT INTO "Membership" (
    "id",
    "userId",
    "organizationId",
    "role",
    "createdAt"
)
SELECT
    gen_random_uuid()::text,
    u."id",
    o."id",
    'MANAGER'::"Role",
    NOW()
FROM "User" u
CROSS JOIN "Organization" o
WHERE u."email" = 'manager@worksphere.com'
AND o."slug" = 'demo-organization'
ON CONFLICT ("userId", "organizationId")
DO UPDATE SET "role" = EXCLUDED."role";
```

### 9.5 Configure Team Member

```sql
INSERT INTO "Membership" (
    "id",
    "userId",
    "organizationId",
    "role",
    "createdAt"
)
SELECT
    gen_random_uuid()::text,
    u."id",
    o."id",
    'MEMBER'::"Role",
    NOW()
FROM "User" u
CROSS JOIN "Organization" o
WHERE u."email" = 'member@worksphere.com'
AND o."slug" = 'demo-organization'
ON CONFLICT ("userId", "organizationId")
DO UPDATE SET "role" = EXCLUDED."role";
```

### 9.6 Configure Auditor

```sql
INSERT INTO "Membership" (
    "id",
    "userId",
    "organizationId",
    "role",
    "createdAt"
)
SELECT
    gen_random_uuid()::text,
    u."id",
    o."id",
    'AUDITOR'::"Role",
    NOW()
FROM "User" u
CROSS JOIN "Organization" o
WHERE u."email" = 'auditor@worksphere.com'
AND o."slug" = 'demo-organization'
ON CONFLICT ("userId", "organizationId")
DO UPDATE SET "role" = EXCLUDED."role";
```

### 9.7 Verify Organization Memberships

```sql
SELECT
    u."name",
    u."email",
    o."name" AS organization,
    m."role"
FROM "Membership" m
JOIN "User" u
    ON m."userId" = u."id"
JOIN "Organization" o
    ON m."organizationId" = o."id"
WHERE o."slug" = 'demo-organization';
```

Exit PostgreSQL:

```sql
\q
```

Log out and log in again using the corresponding accounts to verify their role-specific dashboards.

Direct database role provisioning is intended exclusively for local development and assessment demonstrations.

## 10. Running Automated Tests

### 10.1 Frontend Unit and Component Tests

From the frontend directory:

```powershell
npm run test
```

Expected result:

```text
Test Files 23 passed
Tests 253 passed
```

### 10.2 Generate Coverage Report

```powershell
npm run test:coverage
```

Open the generated HTML report:

```powershell
Start-Process coverage/index.html
```

### 10.3 Install Playwright Browser

```powershell
npx playwright install chromium
```

### 10.4 Configure Local E2E Testing

Before running Playwright, ensure that:

- PostgreSQL is running.
- Redis is running.
- The backend is running.
- The frontend is running.
- The database is a disposable local development or testing database.

Temporarily update `backend/.env`:

```env
NODE_ENV=development
E2E_TESTING=true
```

Restart the backend after modifying its environment configuration.

This setting enables local test fixture provisioning and a higher authentication rate limit for automated testing.

Never enable this setting in production.

### 10.5 Execute Playwright Tests

From the frontend directory:

```powershell
npm run test:e2e
```

Expected result:

```text
66 passed
```

Run browser tests in headed mode:

```powershell
npm run test:e2e:headed
```

Open the HTML test report:

```powershell
npx playwright show-report
```

The automated tests create dedicated test users, organizations, projects and tasks. These records are not automatically removed after execution.

### 10.6 Restore Normal Configuration

After completing browser tests, update `backend/.env`:

```env
E2E_TESTING=false
```

Restart the backend to restore normal authentication rate limiting.

## 11. Code Quality Verification

### Frontend

```powershell
npx tsc --noEmit
npm run lint
npm run build
npm audit
```

### Backend

```powershell
npm run build
npx tsc --noEmit -p scripts/tsconfig.json
npx prisma validate
npx prisma migrate status
npm audit
npm audit --omit=dev
```

All these checks passed during the final Assessment 01 verification.

Dependency audit results may change over time as new vulnerabilities are disclosed.

## 12. Application Service Configuration

| Service | Address | Purpose |
|---|---|---|
| Frontend | localhost:3000 | Application interface |
| Backend | localhost:5000 | REST API server |
| PostgreSQL | localhost:5433 | Persistent database |
| Redis | localhost:6379 | Infrastructure for future asynchronous processing |

Redis is available as infrastructure. Full background job processing is outside Assessment 01.

## 13. Troubleshooting

### Docker Is Not Running

Start Docker Desktop and execute:

```powershell
docker compose up -d
```

### Port Already in Use

Inspect running containers:

```powershell
docker ps
```

Inspect processes using application ports:

```powershell
netstat -ano | findstr :3000
netstat -ano | findstr :5000
netstat -ano | findstr :5433
netstat -ano | findstr :6379
```

Stop conflicting services only after confirming that they are safe to stop.

### Prisma Client Is Not Generated

From the backend directory:

```powershell
npx prisma generate
```

### Database Connection Failure

Verify:

- Docker container health.
- PostgreSQL host port 5433.
- DATABASE_URL configuration.
- Database credentials.

Run:

```powershell
npx prisma migrate status
```

### Frontend Cannot Connect to Backend

Verify that the backend health endpoint is reachable and that `NEXT_PUBLIC_API_URL` is configured correctly.

Ensure the backend CORS configuration matches the frontend origin.

Restart the frontend after changing environment variables. Rebuild the production frontend if its public API configuration changes.

### HTTP 429 — Too Many Requests

Authentication endpoints are rate limited.

For authorized local automated testing only, enable E2E_TESTING and restart the backend.

For normal application usage, wait for the rate-limit window to expire.

### HTTP 409 — Task Version Conflict

A task has been modified since the current user loaded it.

Refresh the task information, review the latest version and retry the intended change.

### Prisma Transaction Timeout

Check database connectivity, active database connections and available system resources.

Avoid running unnecessary application instances simultaneously.

Do not reset or delete the database as a first troubleshooting step.

## 14. Stop the Application

Stop the frontend and backend processes using:

```text
Ctrl + C
```

From the project root, stop Docker infrastructure:

```powershell
docker compose down
```

Named database volumes are retained.

Avoid using `docker compose down -v` unless intentionally deleting all local database data.

## 15. Dependency Compatibility

The backend uses Prisma 6.19.3 with dependency overrides for:

- effect: 3.22.5
- deepmerge-ts: 8.0.2

These overrides were introduced to address dependency audit findings while avoiding an immediate breaking migration to Prisma 7.

Database migration checks, schema validation, backend compilation and concurrency and authorization regression tests passed after the changes.

The overrides remain a compatibility risk and should be reviewed during future dependency upgrades.

Use the committed package lock files for reproducible installation.

## 16. Security Notes

- Never commit `.env` or `.env.local` files.
- Generate unique JWT secrets for every environment.
- Use secure passwords.
- Do not reuse local development database credentials in production.
- Keep E2E_TESTING disabled during normal usage.
- Do not expose local database or Redis services publicly.
- Review screenshots and logs before publishing them.
- Configure HTTPS and production-specific security controls before deployment.

## 17. Setup Completion Checklist

- [ ] Required software installed.
- [ ] Repository cloned.
- [ ] PostgreSQL and Redis containers healthy.
- [ ] Backend dependencies installed.
- [ ] Backend environment configured.
- [ ] Unique JWT secrets generated.
- [ ] Prisma Client generated.
- [ ] Database migrations applied.
- [ ] Backend running.
- [ ] Backend health endpoint verified.
- [ ] Frontend dependencies installed.
- [ ] Frontend environment configured.
- [ ] Frontend running.
- [ ] Registration and login verified.
- [ ] Organization created.
- [ ] Project created.
- [ ] Task created.
- [ ] Automated tests executed.
- [ ] E2E testing mode disabled after testing.

## 18. Conclusion

WorkSphere can be executed locally using Docker-based infrastructure and independently running frontend and backend applications.

This setup provides the environment required to demonstrate and evaluate Assessment 01 functionality, automated tests, role-based access control and multi-tenant application behavior.