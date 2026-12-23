# MyStreeT

A complete localhost sneaker store built from **MyStreeT (Foundation) Capstone Project For Certification.pdf**: Angular 22, Spring Boot 3.5 / Java 21, and PostgreSQL. Browse eight seeded sneakers, filter/search, choose a size, maintain a persistent bag, register/sign in, place a mock order, review your orders, and manage products as an admin.

The design uses warm white, charcoal, and forest green, consistent controls, responsive layouts, and locally bundled fonts and sneaker illustrations. The illustrations are demo artwork, not photographs of the named products.

## 1. Install prerequisites

- **Java JDK 21**. Verify with `java -version`.
- **Maven 3.8+**. Verify with `mvn -version`; Maven must report Java 21.
- **Node.js 24.15+ within the 24.x LTS line** and **npm 11+**. Verify with `node -v` and `npm -v`. With nvm, run `nvm install` and `nvm use` from the repository root (see `.nvmrc`).
- **Docker Desktop / Docker Engine with Compose** for the recommended database setup. Alternatively install PostgreSQL 16 or 17 locally; instructions are below.
- Git. Python 3 is optional, only for the API concurrency smoke test.

Clone the repository if needed:

```bash
git clone https://github.com/patilo2_roche/MyStreeT.git
cd MyStreeT
```

Use three terminals. Run all commands from this checkout, with the working directories shown below. No paid services, API keys, or external image hosts are needed. An internet connection is needed for the initial dependency installation.

## 2. Start PostgreSQL — terminal 1

From the repository root:

```bash
docker compose up -d --wait db
```

This creates database `mystreet`, database user `mystreet`, and the **localhost-only demo password** `mystreet_local` on port **5432**. A named volume retains data after container restarts.

**Without Docker:** install and start PostgreSQL, then run the following once as its administrator:

```bash
psql -U postgres -h localhost -f database/create-database.sql
```

On Linux with peer authentication, use `sudo -u postgres psql -f database/create-database.sql`. On Windows, run the SQL in pgAdmin's query tool if `psql` is not on PATH; execute `CREATE DATABASE` outside a transaction. See [database/README.md](database/README.md).

## 3. Start Spring Boot — terminal 2

```bash
cd backend
mvn spring-boot:run
```

Wait for `Started MyStreetApplication`. On first startup Flyway automatically creates all tables and inserts eight products. The application creates the initial admin with a BCrypt password hash. Hibernate validates the schema; it does not recreate tables or erase data.

- API: **http://localhost:8080/api/products**
- Swagger UI: **http://localhost:8080/swagger-ui/index.html**
- OpenAPI JSON: **http://localhost:8080/v3/api-docs**

The default database connection is `jdbc:postgresql://localhost:5432/mystreet`. For a different database/password, set `DB_URL`, `DB_USER`, and `DB_PASSWORD` in the backend terminal before starting. Set `ADMIN_EMAIL` / `ADMIN_PASSWORD` **before the first run** to choose different initial admin credentials. Existing users are never overwritten. See [.env.example](.env.example) and [backend/README.md](backend/README.md) for Bash and PowerShell examples. Spring Boot does not automatically read a root `.env` file.

## 4. Start Angular — terminal 3

```bash
cd frontend
npm ci
npm start
```

Open **http://localhost:4200**. The Angular development server proxies `/api` to port 8080, so cookies and CSRF protection work on the same browser origin. Use `localhost` consistently; do not switch between `localhost` and `127.0.0.1` midway through signing in.

Do not open `index.html` directly or use a plain static file server: the API proxy and Angular route fallback are needed. No global Angular CLI installation is required.

## 5. Try the complete app

1. Open the collection. Filter by brand or US size, or search by name/brand.
2. Open a sneaker, select a size, and click **Add to bag**.
3. Open **Bag**. Change quantities or remove products. Reload to verify persistence.
4. Choose **Continue to checkout**. Create an account or sign in; you return to checkout.
5. Enter a full shipping address. Select **Cash on Delivery** or **Mock UPI**.
6. Place the order. The confirmation displays the full order ID, `PLACED` status, items, address, and total. The bag clears only after a successful API response.
7. Open **My orders** to revisit the order. Only its owner can retrieve it.
8. Sign out, then sign in as the seeded admin:

   | Email | Password |
   | --- | --- |
   | `admin@mystreet.com` | `AdminLocal123!` |

9. Open **Manage products** to create, edit, or delete a product. Changes appear in the collection immediately on navigation. Deleting a previously ordered product preserves the order's original details.

All new registrations are ordinary users. There is no UI for self-promoting to admin. The credentials above are intentionally public **local demo credentials**, not production secrets. Payments are simulated, always succeed after the order passes validation, and collect no real card/UPI data. Prices are USD and sizes are US; shipping is free and no additional tax is calculated in this foundation demo.

## 6. Run checks

Backend JUnit 5 / Mockito / repository / HTTP integration tests, plus an enforced **60% method coverage** minimum:

```bash
cd backend
mvn verify
```

Open `backend/target/site/jacoco/index.html` for coverage. Tests use isolated in-memory H2 in PostgreSQL compatibility mode; your local PostgreSQL data is untouched by this Maven suite.

Frontend strict compilation, lint, and cart unit tests:

```bash
cd frontend
npm run build
npm run lint
npm test
```

Optional automated browser checks (backend and frontend must already be running, with the default demo admin and seeded catalog):

```bash
cd frontend
npx playwright install --with-deps chromium
npm run test:e2e
```

Actual PostgreSQL API / concurrency checks (run from the repository root, with the backend running):

```bash
python3 scripts/smoke-test.py
```

The browser and smoke checks create test accounts/orders; the smoke check removes its catalog test product. Browser shopping tests consume two pairs of seeded Air Max 90 stock per run. Use a disposable local database for repeated test runs. [docs/TESTING.md](docs/TESTING.md) describes the manual checks, performance targets, and recorded results.

## 7. Stop and restart

Press `Ctrl+C` in the frontend and backend terminals. Stop the database with:

```bash
docker compose stop db
```

Restart with the commands above; products, accounts, and orders persist in PostgreSQL. The bag persists in browser localStorage. Sign-in survives page refresh, but expires after eight idle hours, logout, or a backend restart (sessions are held in backend memory).

To **deliberately erase all Docker demo data**, run `docker compose down -v`, then repeat steps 2–4. This deletes the database volume, accounts, inventory edits, and orders. Do not use it on data you want to keep.

## Optional: database-free preview

```bash
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```

The `dev` profile uses H2; all its data disappears when the backend stops. The default and `prod` profiles use PostgreSQL. Stop any existing backend before switching; both use port 8080. The Angular command stays the same.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| Database connection refused | Start PostgreSQL, check port 5432, then verify `DB_URL`. |
| PostgreSQL password authentication failed | Match the backend `DB_PASSWORD` to the database's password. Changing Compose environment values does not change a password in an existing volume. |
| Port 5432 already in use | Use the existing local PostgreSQL instance, or change the Compose host port and `DB_URL` together. |
| Java release 21 not supported | Point `JAVA_HOME` and Maven to JDK 21. |
| Angular engine / TypeScript errors | Use Node 24.15+ / npm 11+, then `npm ci`. |
| UI says it cannot reach the server | Start the backend and verify `http://localhost:8080/api/products`. Restart `npm start` if the proxy was changed. |
| 403 on a POST in Swagger/Postman | First call `GET /api/auth/csrf`; send its token as `X-XSRF-TOKEN`, preserving cookies. The supplied Postman collection does this automatically. |
| Sign-in lost | Sessions expire on logout, eight idle hours, or backend restart. Sign in again; the bag remains. |
| Out-of-stock checkout | Update/remove the affected bag item. Stock is rechecked transactionally on the server. |
| Admin password setting did not change the old admin | Seeding only inserts a missing account; it never resets existing passwords. For a fresh disposable demo, recreate the database or choose a new admin email. |
| Broken custom product image | The UI displays a bundled fallback; use a reachable HTTP(S) URL or `/images/air.svg`. |

## Repository guide

- [backend/README.md](backend/README.md): Java configuration, API, services and authentication.
- [frontend/README.md](frontend/README.md): Angular routes, state and design implementation.
- [database/README.md](database/README.md): connection, schema, migrations, seed data and SQL examples.
- [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md): every PDF section mapped to code/checks, optional scope and process items.
- [docs/API.md](docs/API.md): contracts, errors and runnable examples.
- [docs/MyStreeT.postman_collection.json](docs/MyStreeT.postman_collection.json): importable API workflow.
- [docs/DESIGN.md](docs/DESIGN.md): colors, typography, components, responsive and accessibility decisions.
- [docs/TESTING.md](docs/TESTING.md): test commands and verification evidence.
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): data relationships, method responsibilities and trade-offs.

## Delivery and AI assistance

The PDF's suggested three-sprint scope is represented by foundations/catalog, authentication/cart, and checkout/admin/testing. All required application features are implemented; human peer review and merging to `main` remain repository-maintainer activities, not claims made by this implementation. The optional search, catalog pagination, and basic address formatting are included.

Codex assisted with requirement extraction, code generation, original SVG demo illustrations, design, documentation, and test execution. The user prompt requested: “go through all the details provided in the pdf … use angular and spring boot … PostgreSQL … authentication … work end to end on my localhost … minimal [consistent] design … unit tests.” Follow-up implementation tasks derived from that prompt included mapping PDF acceptance criteria to code, testing CSRF/admin/order ownership, and checking ten concurrent checkout requests. Generated code was compiled and exercised; detailed verification is in `docs/TESTING.md`.
