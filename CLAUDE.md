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

TypeScript, Next.js (UI only), NestJS (modular monolith; holds all business logic), PostgreSQL via Prisma. npm workspaces: `apps/web`, `apps/api`, `packages/`. Decisions are recorded in `docs/adr/`.

## Commands

TBD once the app is scaffolded: install, run, test, lint, migrate.

## Out of scope / avoid

- Don't add a dependency without asking

## Git

- Don't add yourself as a collaborator in commit messages
