# Trackbar

## What this is

Trackbar is a learning project intended to help become an AI-native engineer with deep understanding of LLMs and agentic programming. The Trackbar application helps users manage expenses and recurring bills, and gives insights into where their money is going. Users can also belong to one or more households, where common expenses are shared and tracked.

## How to work with me

- Explain the core technical concepts used.
- I am a software engineer, there is no need to explain the obvious
- Highlight the security and reliability concerns and the trade-offs that may occur as result of the implementation if any
- Highlight and explain the system design concepts being adopted.
- For core design decisions, give options, the reasons behind the options and recommendations and let me decide. For more granular decisions, choose the best approach and explain why
- Check my understanding of decisions taken both by myself and yours before moving forward
- Avoid over-engineering the solution.

## Non-negotiable rules

- Money is stored and computed as integer minor units (e.g. pence) with an ISO 4217 currency code. Never use floating point for money. When splitting, the parts must sum exactly to the total. Assign leftover minor units deterministically.
- Do not mix up personal finances with group membership finances.
- Reads and writes should be done on the server authorised by the user which is determined via the request session confirming that they own it and scoped to their personal or group (referred to as cluster) ownership as the case may be
- Never silently combine different currencies. Users must authorise if currencies should be combined and at which rate
- Use deterministic application logic for balances, permissions and financial calculations.
- Design asynchronous consumers for at-least-once delivery and idempotency; do not assume exactly-once processing. Do not mistake recurring bills for duplicate bills. The database should enforce idempotency through a unique constraint
- LLM output is never saved or acted on until it has been validated against a schema and the user has confirmed it, and the model's tools go through the same services and authorisation checks as the API.

## Stack and structure

This repo is the **API**: NestJS (modular monolith; holds all business logic) with PostgreSQL via Prisma, in TypeScript. The Next.js UI is a separate repo, `../trackbar-web` (ADR-004). The OpenAPI description is the contract between them. Project-wide docs live here: `docs/domain-model.md`, `docs/adr/`, `docs/architecture.drawio`. NestJS and Prisma notes: @AGENTS.md

## Commands

Node 24.15+ (see `.nvmrc`). Copy `.env.example` to `.env` first.

- `npm install`
- `npm run db:up` / `npm run db:down`: start or stop Postgres (Docker, host port 5433)
- `npm run db:migrate`: create and apply a Prisma migration after editing `prisma/schema.prisma`
- `npm run dev`: API on http://localhost:3001
- `npm test`: unit tests. `npm run test:e2e`: e2e tests (needs `db:up`)
- e2e tests use the separate `trackbar_test` database (`.env.test`) and refuse to run against any database not ending in `_test`. If it's missing on an old Docker volume: `npm run db:test:create`
- `npm run lint`, `npm run build`

## Out of scope / avoid

- Don't add a dependency without asking

## Git

- Don't add yourself as a collaborator in commit messages
