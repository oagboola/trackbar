# ADR-004: Separate repositories for the API and the web app

- **Status:** Accepted
- **Date:** 2026-11-26
- **Supersedes:** decision 4 of ADR-002 (one repository with npm workspaces)

## Context

ADR-002 put the web app and the API in one repository using npm workspaces. Before anything was committed, that was changed: the API and the web app should live in separate repositories.

## Decision

- **`trackbar`** (this repo) is the **API**: a NestJS project at the repo root. It also holds the project-wide documents: CLAUDE.md, the domain model, the ADRs and the architecture diagram.
- **`trackbar-web`** is the **Next.js UI**, with its own CLAUDE.md that points back to this repo for product rules.
- No workspaces or shared packages. The **OpenAPI description of the API is the contract** between the two.

The rest of ADR-002 still stands: a modular monolith, the browser calling the API directly, and the worker as a separate process in the API codebase.

## Consequences

- **No shared TypeScript types.** The web app gets its types from the API's OpenAPI document, for example by generating a typed client. Until then, request and response shapes are duplicated by hand, and they can drift apart.
- **Changes that span both repos happen in two steps.** The API must stay backwards compatible while the web app catches up: add new fields first, and remove old ones only once nothing uses them.
- **Each repo gets its own CI pipeline and deploys on its own.** This matches how they're deployed anyway.
- **Agent context is split.** An agent working in `trackbar-web` sees only that repo's CLAUDE.md unless pointed to this one. Rules that apply to both (money handling, how to work with me) are summarised in the web repo's CLAUDE.md and must be kept in sync by hand.
- The two repos' versions of Node, TypeScript and lint config can diverge. Each repo declares its own.

## Revisit when

- Keeping the two repos in sync (types, rules, coordinated releases) costs more than the separation is worth.
