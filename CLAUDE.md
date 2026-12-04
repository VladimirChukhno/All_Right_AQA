# CLAUDE.md

Instructions for the AI agent working in this repository.

## Project

Playwright + TypeScript test suite:
- UI: https://www.saucedemo.com (`standard_user` / `secret_sauce`), Page Object Model.
- API: https://restful-booker.herokuapp.com (`admin` / `password123`), client + builders + fixtures.
- Bonus: `bonus/generate-test.mjs` turns a plain-text test case into a Playwright spec via `claude -p`.

## Commands

```bash
npm test                 # ui + api projects
npm run test:ui
npm run test:api
npm run test:smoke       # @smoke only
npm run typecheck        # tsc --noEmit, must be clean before any hand-off
npx playwright test -g "TC-CHK-001"
```

## Layout

- `src/config/env.ts` — base URLs and credentials, overridable via env vars. Never hardcode URLs or credentials in specs.
- `src/ui/pages/*.page.ts`, `src/ui/components/*` — page objects. Locators live only here, specs never call `page.locator(...)` for app elements.
- `src/ui/fixtures/ui.fixture.ts` — page-object fixtures and `loggedInInventoryPage`.
- `src/ui/test-data/ui.data.ts` — products, prices, exact UI messages, `buildCustomer()`.
- `src/api/clients/booker.client.ts` — the only place that calls `APIRequestContext`. Endpoints are an enum, path params via `.replace()`.
- `src/api/builders/booking.builder.ts` — request bodies with overrides; dates relative to today (`isoDate`).
- `src/api/fixtures/api.fixture.ts` — `booker`, `token`, `createdBooking`, `trackBookingForCleanup` (deletes bookings after the test).
- `tests/ui`, `tests/api` — specs. `tests/generated` — output of the bonus generator.

## Rules

- Locators: `getByTestId` (`testIdAttribute` is `data-test`) or `getByRole`. No CSS/XPath chains.
- Test title: `[TC-<ABBR>-<NNN>] Positive|Negative - <description>`. Positive cases first in a file.
- Every precondition, action and verification is its own `test.step()`.
- Tags: `@smoke` or `@regression`, plus `@ui` / `@api`; `@known-bug` for documented defects.
- One scenario per `test()`. No loops that generate tests.
- Specs are written full width: `test("title", { tag: [...] }, async ({ fixtures }) => {` and imports stay on one line (`.prettierrc` sets `printWidth: 320` for specs).
- No comments in code.
- Assert only values confirmed on the live system (exact messages, status codes, response shapes). If unsure, check the system or ask; never invent.
- Known defects: the test asserts the correct behaviour and is marked `test.fail(true, "BUG-XXX-NN: ...")`; the bug is described in README. Make sure the test fails for the bug, not for a broken locator.
- No `waitForTimeout`; rely on web-first assertions.
- Every booking created by a test is registered in `trackBookingForCleanup`.
- Run git write commands only with the owner's explicit approval.
