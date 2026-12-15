# Module 05 — DevOps, CI/CD & Monitoring

**Student:** Ayush Gupta  
**Internship:** Codomax Digital Solutions  
**Module dates:** 11 November 2026 – 15 November 2026  
**Priority:** High

A beginner-friendly DevOps learning project demonstrating a small Node.js application, automated checks with GitHub Actions, Docker image builds, an optional Render deployment hook, and basic health/log monitoring.

> **Honest progress note:** The repository package contains source code and automation configuration. It does not prove that GitHub Actions, a Docker build, or a hosted deployment has succeeded yet. Complete the steps, retain the real run results, and only mark checklist items complete after verifying them.

## Project flow

```text
GitHub push / pull request
          |
          v
   GitHub Actions CI
   - npm ci
   - syntax check
   - automated tests
          |
          v
     Docker image build
          |
          v
 Optional Render deploy hook (main branch)
          |
          v
   Live Node.js application
          |
          v
 Health endpoint + JSON logs + scheduled monitor
```

## What the application does

The **Codomax DevOps Monitor** is a small web dashboard that displays the pipeline stages and calls two endpoints:

- `GET /health` — health status, environment, uptime and timestamp.
- `GET /api/info` — application version, Node.js runtime and pipeline stages.

The server writes one JSON log record per request to standard output. Docker captures those logs, so they can be inspected with `docker compose logs` or the hosting provider's log viewer.

## Project structure

```text
.
├── .github/workflows/
│   ├── ci-cd.yml
│   └── monitor.yml
├── docs/
│   ├── 01-devops-and-git.md
│   ├── 02-ci-cd-pipeline.md
│   ├── 03-docker-and-deployment.md
│   ├── 04-monitoring-and-logs.md
│   └── 05-troubleshooting.md
├── evidence/README.md
├── lab-notes/module05-worklog.md
├── public/
│   ├── app.js
│   ├── index.html
│   └── styles.css
├── scripts/health-check.ps1
├── scripts/health-check.sh
├── src/app.js
├── src/server.js
├── tests/app.test.js
├── .dockerignore
├── .env.example
├── .gitignore
├── Dockerfile
├── compose.yaml
├── package.json
├── package-lock.json
├── LINKEDIN-POST-DRAFT.md
└── SUBMISSION-CHECKLIST.md
```

## Run locally (Node.js)

Requirements: Node.js 22 or later.

```bash
npm ci
npm run check
npm test
npm start
```

Open `http://localhost:3000`.

## Run with Docker Compose

Requirements: Docker Desktop running with the Linux container engine enabled, or Docker Engine with Compose v2.

PowerShell:

```powershell
Copy-Item .env.example .env
docker compose config
docker compose up --build -d
docker compose ps
```

Open `http://127.0.0.1:3000`.

Test the endpoints:

```powershell
Invoke-RestMethod http://127.0.0.1:3000/health
Invoke-RestMethod http://127.0.0.1:3000/api/info
```

View logs and container health:

```powershell
docker compose logs --tail=100
docker inspect --format='{{.State.Health.Status}}' codomax-devops-monitor
```

Stop the project:

```powershell
docker compose down
```

## GitHub Actions

The `CI-CD Pipeline` workflow runs on pushes to `main`, pull requests targeting `main`, and manual dispatch. It installs dependencies, checks JavaScript syntax, runs automated tests, and builds the Docker image. On pushes to `main`, it can trigger a Render deployment if the `RENDER_DEPLOY_HOOK_URL` repository secret is configured.

The `Scheduled Health Monitor` workflow runs on a schedule and can be run manually. Add the repository Actions variable `APP_BASE_URL` after deploying, without a trailing slash being required. It calls `${APP_BASE_URL}/health` and fails if the endpoint does not respond successfully.

See `docs/02-ci-cd-pipeline.md` and `docs/03-docker-and-deployment.md` before configuring the workflows.

## Deployment

The included deployment guide uses Render as an example. The service must be connected to this GitHub repository and configured to use the root `Dockerfile`; the deployment hook is stored as a GitHub Actions secret. A successful GitHub Actions run only confirms that a deploy request was sent. Verify the deployment in Render and open the live `/health` endpoint before claiming that the application is live.

## Security practices demonstrated

- No runtime third-party packages are required by this sample app.
- Docker runs the Node.js process as the unprivileged `node` user.
- The Compose service binds to localhost by default.
- The container uses a read-only root filesystem, drops Linux capabilities, and enables `no-new-privileges`.
- Environment files are ignored by Git; only `.env.example` is committed.
- Deployment hooks are stored as GitHub Actions secrets and must never be committed.

## Module objectives mapping

| Module objective | Project evidence |
|---|---|
| DevOps culture and Git/GitHub workflow | `docs/01-devops-and-git.md`, branch and pull-request practice |
| CI/CD, automated testing, build and deployment | `.github/workflows/ci-cd.yml`, `tests/app.test.js`, `docs/02-ci-cd-pipeline.md` |
| GitHub → Build → Test → Docker → Deploy → Monitor | CI/CD workflow, `Dockerfile`, Render hook guide and monitor workflow |
| Basic logs and observability | JSON application logs, `/health`, `docker compose logs`, `.github/workflows/monitor.yml` |

## Final reflection

After finishing the practical tasks, add a short reflection in `lab-notes/module05-worklog.md`. Describe the workflow run you observed, tests that passed, Docker image build result, deployment URL (if deployed), health-check result, and any issue you solved. Do not claim steps that you did not run.
