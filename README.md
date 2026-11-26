# Trackbar API

Personal and shared expense tracking: personal expenses, recurring bills, and expenses shared within a group ("cluster"). This repository is the NestJS API. The Next.js UI lives in the separate `trackbar-web` repository.

It's also a learning project. Design decisions are recorded in [`docs/adr/`](docs/adr/), the domain in [`docs/domain-model.md`](docs/domain-model.md), and the architecture in [`docs/architecture.drawio`](docs/architecture.drawio).

## Local setup

Requirements: Node 24.15+ (`nvm use` reads `.nvmrc`) and Docker.

```bash
npm install
cp .env.example .env
npm run db:up
npm run dev
```

Check it works: `curl http://localhost:3001/health` should return `{"status":"ok","database":"up"}`.

## Tests

```bash
npm test
npm run test:e2e
```

The e2e tests need the database running (`npm run db:up`). They use a separate `trackbar_test` database (configured in `.env.test`), so they never touch your development data. It's created automatically on a fresh Docker volume. If your volume predates it, run `npm run db:test:create` once.
