# ADR-005: Vitest for tests, ESLint for linting (API)

- **Status:** Accepted
- **Date:** 2026-11-26

## Context

The NestJS 12 generator chose Vitest and oxlint by default. They were kept without discussion at first. This ADR makes both choices explicit.

## Decision

- **Tests: Vitest.** NestJS 12 is ESM-only, and Vitest runs ES modules natively. Jest's ESM support still needs experimental Node flags and has trouble mocking ES modules.
- **Linting: ESLint with typescript-eslint's type-checked recommended rules**, replacing oxlint. Config is in `eslint.config.mjs`.

## Options considered

- **Jest:** rejected. It would mean fighting ESM configuration, with no benefit over Vitest. The cost of Vitest is small: older NestJS examples use Jest, so `jest.fn()` sometimes has to be translated to `vi.fn()`.
- **oxlint:** much faster, with a small config, but it has fewer rules and plugins and is younger. Rejected so that:
  - both repos use the same linter (`trackbar-web` uses ESLint through Next.js)
  - project-specific custom rules can be written later, e.g. banning float parsing of money, or Prisma access outside the Prisma module, to enforce module boundaries

## Consequences

- Type-aware linting is slower than oxlint. That's negligible at Trackbar's size, but it will grow with the codebase.
- `@typescript-eslint/no-floating-promises` is an error, which matters for async database and queue code.
- More dependencies: `eslint`, `@eslint/js`, `typescript-eslint`, `globals`.

## Revisit when

- Lint time slows down local work or CI noticeably. oxlint can then be run alongside ESLint for speed, or replace it.
