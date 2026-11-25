# ADR-003: Use Prisma for database access

- **Status:** Accepted
- **Date:** 2026-11-25

## Context

The API needs type-safe access to PostgreSQL, schema migrations, and transactions. Several domain invariants (domain model, "Invariants") should be enforced by the database itself, not only by application code.

## Decision

Use **Prisma**: its schema file defines the data model, Prisma Migrate generates the SQL migrations, and Prisma Client is used for queries.

## Options considered

- **Prisma:** chosen. It's productive, widely used, and has a typed client, a clear schema file and good migration tooling.
- **Drizzle:** closer to SQL and its schema can express more constraints, but it has a smaller ecosystem.

## Consequences

**Not every invariant can be written in the Prisma schema.** It handles uniqueness (e.g. one bill occurrence per period), required relations and enums (payment status). Other rules need handling outside it:

| Invariant | Where it's enforced |
| --- | --- |
| Amounts are positive integers | A `CHECK` constraint, hand-added to the generated SQL migration |
| Shares add up to the expense total | Application code, inside **one transaction** that writes the expense and its shares together. This is a rule across several rows, which a simple constraint can't express. |
| Payment status only moves along allowed paths | Application code (one service), plus tests |
| Balances | Calculated queries. `groupBy`/`aggregate` where possible, raw SQL (`$queryRaw`) where needed. |

**Money:** amounts are stored as integer minor units (`Int` or `BigInt`), never `Decimal` or `Float`. The choice between `Int` and `BigInt` is made when the first money table is created.

**Hand-edited migrations must be reviewed and committed like code.** `prisma migrate dev` re-creates them from the schema, so any manual SQL must live in the migration files themselves.

## Revisit when

- The amount of hand-written SQL in migrations and `$queryRaw` grows to the point where Prisma is mostly being worked around.
