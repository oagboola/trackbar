# ADR-002: Architecture and repository structure

- **Status:** Accepted. Decision 4 (one repository) is superseded by [ADR-004](004-separate-api-and-web-repositories.md).
- **Date:** 2026-11-25
- **Diagram:** [architecture.drawio](../architecture.drawio)

## Context

Trackbar needs a web UI, an API that holds all business rules (money, shares, authorisation), a relational database, and later background processing (recurring bills, reminders, receipts) and AI features. It is built by one person, for learning, so each piece of complexity needs to justify itself.

## Decision

1. **Modular monolith.** The backend is one NestJS application, deployed as one service. It is split into modules that follow the domain model (auth, users, clusters, expenses/shares/payments, bills, categories, and later assistant). Modules call each other through their services, never by reading each other's tables directly.
2. **The browser calls the API directly.** Next.js renders the UI only, with no business logic. All rules and authorisation live in the API, which authenticates requests with a secure session cookie.
3. **The worker is a separate process in the same codebase** (later). It reuses the API's modules, but runs on its own so background work never holds an HTTP request open. Events reach it through an outbox table and a queue (ADR to follow when it's built).
4. ~~**One repository using npm workspaces:**~~ *Superseded by ADR-004.*
   ```
   apps/web      Next.js
   apps/api      NestJS (also the worker's entry point later)
   packages/     shared code, e.g. request/response types and validation schemas
   ```
   No extra monorepo tool (Turborepo, Nx) until build times call for one.

## Options considered

- **Microservices:** rejected. They mean separate deployments, network calls between services, and distributed data, which don't pay off for one developer at this scale. A modular monolith keeps the option to split later if a module ever needs it.
- **Next.js as a proxy in front of the API (BFF):** rejected for now. It hides the API from the browser, but adds a second server layer where logic could leak. It's worth revisiting if cookie or CORS setup becomes painful.
- **Turborepo / Nx:** rejected for now. npm workspaces cover dependency linking. Turborepo can be added later without restructuring.

## Consequences

- **CORS and cookies need careful setup**, because the web app and the API run on different origins: credentials allowed only from the web origin, and `SameSite` / `Secure` cookie flags set correctly.
- **The API is the single place to secure.** Every rule in CLAUDE.md is enforced there, and the AI tools will go through it too.
- **Module boundaries are enforced only by convention**, so code review matters. A module importing another module's database access directly is a smell.
- **Shared packages must stay small** (types and schemas), so they don't become a dumping ground that couples the web app to API internals.

## Revisit when

- One module needs to scale or deploy independently of the others.
- Cookie or CORS problems between the web app and the API keep recurring (consider the proxy option).
- Builds or test runs across workspaces become slow (consider Turborepo).
