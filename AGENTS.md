## Environment

- Monorepo: `apps/backend` is the Fastify + clean-arch API; `apps/web` is the Next.js frontend. Postgres runs via `docker-compose.yml`.
- Use `./scripts/init.sh` to start the project.
- Use `./scripts/stop.sh` to stop dev processes.
- Use `./scripts/stop.sh --clean` to stop processes and reset generated local state. It drops the branch database when DB support is enabled.
- Do not run app dev servers directly.
- Before starting any task, init the Environment.

## Backend

- Before backend work, you must load/use the `clean-arch` skill.
- Follow clean architecture: `domain/` <- `usecase/` <- `infra/`.
- `src/main.ts` is the composition root and the only place that wires concrete infra classes.
- `process.env` is only allowed in `src/config/env.ts`.
- Handlers validate input and call use cases; handlers do not catch errors.
- Run `.claude/skills/clean-arch/scripts/run-gates.mjs` after implementing or changing any backend feature, and again before declaring backend work done. Fix any failing gate before moving on.
- Use the provided gates and linters. Do not create replacement gates.

## Frontend Tests

- Always use playwright-cli for any type of navigation test. Load playwright-cli skill. Do not use Playwright. Do not create e2e folders for playwright tests.
- Use the design system and pages: `docs/design-system` to confirm the UI matches the design.
- Do not create granular tests. Only critical ones that can change business rules or important behavier on the UI

## Frontend UI Design and Styling

- Load the `tailwindcss-advanced-layouts` skill for guidance before styling.
- Use the design system tokens in `docs/design-system/tokens/catraca-tokens.html` for any page, component, or visual element.
- Pages are already designed and styled. Check `docs/design-system/pages/catraca-pages.html` for de list of pages.
- Style with Tailwind utility classes and the primitives in `docs/design-system/components/`.
- `apps/web/app/globals.css` is reserved for design tokens (`@theme inline`) and a minimal set of truly global rules. Do not acumulate component or page styles there - add only what cannot be expressed via Tailwind utilities or primitives.

## Code Style

- Keep functions small, focused, and explicitly typed.
- Prefer small modules over large files; Follow SOLID (SRP), a component must have only one reason for change
- Avoid `any`, duplicated logic, and deep nesting.
- Error messages must include the offending value and expected shape.
- Comments explain why, not what.
- Early returns over nested ifs. Max 2 levels of indentation.

## Tests And Logs

- Every new backend function gets a test; bug fixes get a regression test.
- Run backend tests with `npm --workspace @catraca/backend run test`.
- Mock external I/O with named fake classes, not inline stubs.
- Use structured JSON for observability logs and plain text for CLI output.

## Rules

- NEVER create temp files in the project root, such as playwright tests files, scripts.