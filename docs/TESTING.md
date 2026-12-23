# Test guide and verification record

Verified in this workspace on **2026-12-17** with Java 21, Node 24.15, Angular 22.3.2, Spring Boot 3.5.16 and native PostgreSQL 16.16. Results below refer to the implementation in this checkout; rerun the commands on your machine because localhost timings depend on hardware/load.

## Recorded results

| Check | Result |
| --- | --- |
| `mvn verify` in backend | **22 tests passed**: 5 Mockito service, 3 JPA repository, 14 HTTP integration tests |
| JaCoCo method coverage | **87 / 90 methods = 96.67%**; enforced minimum 60% |
| JaCoCo line / branch coverage | 93.38% lines / 83.33% branches |
| Fresh `npm ci` | Successful from committed lockfile |
| `npm run build` | Strict Angular production build passed; initial JS/CSS ~319 kB raw, ~86 kB estimated transfer (local font/image assets are additional) |
| `npm run lint` | Passed |
| `npm test` | **5 cart unit tests passed** |
| `npm run test:e2e` | **3 Chromium browser journeys passed** |
| `python3 scripts/smoke-test.py` | PostgreSQL auth/CSRF/CRUD/ownership/logout/transaction/concurrency checks passed |
| Ten simultaneous catalog requests | All 200; slowest **0.189 seconds** in final smoke run |
| Ten simultaneous orders for one remaining pair | Exactly **one 201**, **nine 409**; stock ended at zero; slowest **0.447 seconds** |
| Postman collection via Newman | **17 assertions passed**, no failures; all 15 collection requests succeeded (plus automatic CSRF requests) |
| Browser paint sample | First contentful paint **568 ms** on a localhost catalog load, below the PDF's 5-second target; a sample, not a performance guarantee |
| Responsive/visual check | Desktop and 390px mobile layouts inspected; no horizontal page overflow |
| npm dependency audit | **0 reported vulnerabilities**, including development dependencies after clean install |

The supplied Docker Compose PostgreSQL 17 recipe was not executed here because a local Docker CLI was unavailable. End-to-end persistence, SQL migrations and locking were exercised against an actual native PostgreSQL 16 instance. H2 is used only for fast backend tests. Public deployment and production load testing are outside the PDF's localhost scope.

## Backend

```bash
cd backend
mvn verify
```

Reports: `target/surefire-reports/`, `target/site/jacoco/index.html`.

- `ServiceUnitTest`: password hashing/default non-admin behavior, user authorization, complete-size filtering, missing product operations, authoritative price/order snapshot behavior.
- `RepositoryTest`: unique user email, soft-deleted product lookup behavior, owner-scoped order queries.
- `ApiIntegrationTest`: all catalog/auth/admin/order paths, invalid input, admin-injection rejection, unauthorized access, session/logout, CSRF cookie/enforcement, inventory decrement, order ownership, deleted-product history, insufficient stock and whole-order rollback, OpenAPI availability.

Spring Security's mock CSRF request helper can replace the real repository with its session-based test repository. The real-cookie test uses a fresh context so it tests the actual cookie configuration; production code is not changed for tests.

## Frontend

```bash
cd frontend
npm ci
npm run build
npm run lint
npm test
```

Cart unit tests cover cent-accurate money calculations, valid restoration, corrupt JSON/shapes, manipulated quantities/prices/duplicates, unsafe image URLs and invalid sizes. TypeScript/Angular template checks run in the production build.

## Browser workflows

Start PostgreSQL, the backend, and Angular first. Use a disposable seeded database and the documented demo admin.

```bash
cd frontend
npx playwright install --with-deps chromium
npm run test:e2e
```

1. Guest filters products, chooses a size, adds to bag, changes quantity, reloads, registers at checkout, reloads again, enters address, pays with Mock UPI, gets confirmation, sees order history, is denied admin access, logs out and is redirected from orders.
2. Admin creates a product, edits its price, sees it in the catalog, checks the second catalog page, searches for it, and deletes it through the confirmation dialog.
3. At 390px width, catalog has no horizontal overflow and the bag shows its usable empty state.

Failure traces are retained under ignored `frontend/test-results`. Tests create customer/order data and decrement seeded stock; use a fresh disposable database or restore inventory after repeated runs. Do not run the smoke/Newman/browser suites simultaneously against the same database: they deliberately mutate it.

## PostgreSQL API/concurrency test

```bash
python3 scripts/smoke-test.py
```

Uses only Python's standard library. Optional `API_URL`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` environment variables. Creates one test product with stock 1, logs in a newly registered customer, verifies authorization/CSRF, sends ten parallel reads and ten parallel orders, verifies exactly one order/zero remaining stock, verifies owner isolation/logout, and soft-deletes its product. Test accounts/orders remain for inspection. Responses must stay below one second for the script's local performance assertion.

## Postman and Swagger

Import [MyStreeT.postman_collection.json](MyStreeT.postman_collection.json). Set `baseUrl` if needed, keep Postman's cookie jar enabled, and run requests in order. A pre-request script fetches CSRF tokens automatically. Each run creates a unique customer and order; admin CRUD removes its temporary product. The collection consumes one Air Max 90 unit.

The same collection was checked with:

```bash
npx --yes newman@6 run docs/MyStreeT.postman_collection.json
```

Newman is an optional, externally invoked verification tool, not a runtime or committed project dependency.

Swagger: `http://localhost:8080/swagger-ui/index.html`. First execute `GET /api/auth/csrf`, then register/login. Cookies and Swagger's configured CSRF support carry subsequent mutations. [openapi.json](openapi.json) is a checked-in snapshot of the generated contract; the live endpoint is authoritative after future code changes.

## Manual acceptance checklist

- [x] At least eight seeded products have names, prices, images and detail pages.
- [x] Brand/size filters combine; search and pagination work.
- [x] Explicit size choice is required before adding to the bag.
- [x] Quantity changes recalculate totals; localStorage survives refresh.
- [x] Removing the last bag item gives the empty state.
- [x] Checkout requires sign-in, preserves the return URL and validates required shipping fields.
- [x] Successful order shows ID, `PLACED`, item snapshots and total; clears bag.
- [x] Orders are visible only to their owner, including after product deletion.
- [x] Guest/customer cannot use admin product mutations; admin CRUD updates catalog.
- [x] Login survives refresh; logout invalidates the session.
- [x] Errors use consistent JSON and readable UI messages.
- [x] Keyboard focus/labels/native delete dialog and desktop/mobile layouts inspected.

Human peer review and merge to main are pending maintainer activities. Automated checks do not substitute for the PDF's requested mentor/peer review.
