# Backend

Spring Boot 3.5, Java 21, Spring Web, Security, Validation, Data JPA, Flyway, PostgreSQL, springdoc, JUnit 5, Mockito and JaCoCo.

## Start locally

1. Follow [database setup](../database/README.md).
2. Open a terminal in `backend` and run `mvn spring-boot:run`.
3. Check `http://localhost:8080/api/products`.
4. Start the [Angular frontend](../frontend/README.md).

The default profile and `prod` connect to PostgreSQL. `mvn spring-boot:run -Dspring-boot.run.profiles=dev` uses a temporary H2 database instead. Flyway runs both schema and catalog migrations automatically on either database. A separate idempotent startup component hashes and inserts the initial admin.

Package and run without Maven's development runner:

```bash
mvn verify
java -jar target/mystreet-1.0.0.jar
```

## Configuration

| Environment variable | Default | Meaning |
| --- | --- | --- |
| `DB_URL` | `jdbc:postgresql://localhost:5432/mystreet` | JDBC connection URL |
| `DB_USER` | `mystreet` | PostgreSQL role |
| `DB_PASSWORD` | `mystreet_local` | Local database password |
| `ADMIN_EMAIL` | `admin@mystreet.com` | Initial administrator email |
| `ADMIN_PASSWORD` | `AdminLocal123!` | Initial administrator password; used only for a missing email |
| `PORT` | `8080` | HTTP port; update the frontend proxy if changed |
| `COOKIE_SECURE` | `false` | Set true only when serving through HTTPS |

Bash example:

```bash
export DB_PASSWORD='your-local-password'
export ADMIN_PASSWORD='your-new-admin-password'
mvn spring-boot:run
```

PowerShell example:

```powershell
$env:DB_PASSWORD = 'your-local-password'
$env:ADMIN_PASSWORD = 'your-new-admin-password'
mvn spring-boot:run
```

Match the database password to the one used when creating the PostgreSQL role. A `.env` file is not loaded automatically by Spring Boot.

## Authentication and authorization

The app uses a server-side session identified by an HttpOnly, SameSite=Lax `JSESSIONID` cookie. Successful login rotates an existing session ID. Passwords use BCrypt. Registration defaults to `isAdmin=false` and rejects unknown JSON properties, including attempted admin flags. Maximum password length is 72 UTF-8 bytes because of BCrypt's input limit.

`GET /api/auth/csrf` materializes a CSRF token in the readable `XSRF-TOKEN` cookie. Angular sends it in `X-XSRF-TOKEN` on same-origin mutations. Swagger can send it after calling the CSRF endpoint; the Postman collection fetches it automatically. Do not disable CSRF to work around client setup problems.

`AuthService.requireAdmin` reloads the boolean flag from the database for every product mutation; frontend hiding is only a usability measure. Orders are queried by both order ID and authenticated owner ID. A different user's order returns 404. No permissions tables, scopes, or full RBAC system are introduced.

Session choice: simpler logout/invalidation and no bearer token stored in JavaScript-accessible storage; it requires CSRF protection and backend session memory. Sessions last across refresh, expire after eight idle hours, and are lost on backend restart. JWT was intentionally not selected. CORS is unnecessary for the documented same-origin Angular proxy setup.

## Layers and tests

Controllers validate DTOs and delegate to services. Services apply authorization, price/stock rules and transactions. Repositories use parameterized JPA queries. Entities are never serialized directly; DTOs omit password hashes and internal deletion state.

`mvn verify` runs unit tests, repository tests, HTTP integration tests, and a 60% method coverage gate. See `target/site/jacoco/index.html` and [test guide](../docs/TESTING.md). H2 tests are complemented by `python3 scripts/smoke-test.py` from the root against a running PostgreSQL-backed API.

Console request logs contain method, path, status and duration. They do not log request bodies, passwords, cookies or shipping addresses. Structured error responses use `timestamp`, `path`, `error` and `message`.

See [API documentation](../docs/API.md) and [architecture/method reference](../docs/ARCHITECTURE.md).
