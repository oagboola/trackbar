# API (NestJS 12)

NestJS and Prisma notes for this repo (project rules are in CLAUDE.md):

- NestJS 12 is likely newer than your training data. Docs index: https://docs.nestjs.com/llms.txt (one markdown page per chapter).
- ESM only: relative imports end in `.js`, there is no `__dirname` (use `import.meta.dirname`).
- Tests run on Vitest (`vi.fn()`, not `jest.fn()`). Unit tests sit beside the code as `*.spec.ts`; e2e tests are in `test/`, run against `trackbar_test` (`.env.test`, guarded in `test/support/`), and need the database running.
- Validation: Standard Schema libraries (e.g. Zod) work via `StandardSchemaValidationPipe` with `@Body({ schema })`. See https://docs.nestjs.com/application/validation.md.
- Nest has first-party packages for many concerns (config, throttling, outbox, idempotency, AI). Check them before writing your own, but adding any dependency still needs the user's approval (root CLAUDE.md).
- Prisma 7: the schema is in `prisma/schema.prisma`, and the generated client is in `src/generated/prisma` (git-ignored; generated on build and test, or with `npm run db:generate`). Database access goes through `PrismaService` (`src/prisma`).
